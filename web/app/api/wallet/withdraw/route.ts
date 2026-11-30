export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getCurrentUser } from "@/server/auth/sessions";
import { getServerConfig } from "@/server/env";
import {
  fetchWalletOverview,
  provisionUserWallet,
} from "@/server/wallet/service";
import {
  ngnToTokenStroops,
  reclaimSusuTokensFromUser,
} from "@/server/stellar/token";

const withdrawSchema = z.object({
  amountNgn: z
    .number()
    .int("Amount must be a whole Naira figure.")
    .min(500, "Minimum withdrawal amount is ₦500.")
    .max(5_000_000, "Maximum single withdrawal is ₦5,000,000."),
  bankName: z.string().trim().min(2, "Select your bank."),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a valid 10-digit NUBAN account number."),
  accountName: z.string().trim().min(2, "Enter the account holder name."),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = withdrawSchema.safeParse({
      amountNgn: Number(body.amountNgn ?? 0),
      bankName: body.bankName,
      accountNumber: body.accountNumber,
      accountName: body.accountName,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid withdrawal details." },
        { status: 400 }
      );
    }

    const { amountNgn, bankName, accountNumber, accountName } = parsed.data;
    const wallet = await provisionUserWallet(user.id);
    const overview = await fetchWalletOverview(user.id);

    if (overview.availableNgn < amountNgn) {
      return NextResponse.json(
        {
          error: `Insufficient available balance. You can withdraw up to ₦${overview.availableNgn.toLocaleString()}.`,
        },
        { status: 400 }
      );
    }

    const { demoNgnRate } = getServerConfig();
    const tokenAmountStroops = ngnToTokenStroops(amountNgn, demoNgnRate);
    if (tokenAmountStroops <= BigInt(0)) {
      return NextResponse.json(
        { error: "Withdrawal amount is too small to settle." },
        { status: 400 }
      );
    }

    const maskedAccount = `••••${accountNumber.slice(-4)}`;
    const txRecord = await prisma.transaction.create({
      data: {
        userId: user.id,
        type: "WITHDRAWAL",
        amountNgn,
        tokenAmountStroops,
        status: "PENDING",
        note: `Bank transfer to ${bankName} (${maskedAccount} · ${accountName})`,
      },
    });

    try {
      const { txHash } = await reclaimSusuTokensFromUser({
        userId: user.id,
        userPublicKey: wallet.publicKey,
        amountStroops: tokenAmountStroops,
      });

      const updatedTx = await prisma.transaction.update({
        where: { id: txRecord.id },
        data: {
          txHash,
          status: "CONFIRMED",
        },
      });

      const updatedWallet = await fetchWalletOverview(user.id);

      return NextResponse.json(
        {
          wallet: updatedWallet,
          transaction: {
            id: updatedTx.id,
            type: updatedTx.type,
            amountNgn: updatedTx.amountNgn,
            tokenAmountStroops: updatedTx.tokenAmountStroops.toString(),
            txHash: updatedTx.txHash,
            status: updatedTx.status,
            note: updatedTx.note,
            createdAt: updatedTx.createdAt,
          },
        },
        { status: 201 }
      );
    } catch (reclaimError) {
      await prisma.transaction.update({
        where: { id: txRecord.id },
        data: { status: "FAILED" },
      });
      throw reclaimError;
    }
  } catch (error) {
    console.error("Withdrawal error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete bank withdrawal.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}