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
  mintSusuTokensToUser,
  ngnToTokenStroops,
} from "@/server/stellar/token";

const topupSchema = z.object({
  amountNgn: z
    .number()
    .int("Amount must be a whole Naira figure.")
    .min(500, "Minimum top-up amount is ₦500.")
    .max(5_000_000, "Maximum single demo top-up is ₦5,000,000."),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = topupSchema.safeParse({
      amountNgn: Number(body.amountNgn ?? body.amount ?? 0),
    });

    if (!parsed.success) {
      const firstIssue =
        parsed.error.issues[0]?.message ?? "Invalid top-up amount.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { amountNgn } = parsed.data;
    const { demoNgnRate } = getServerConfig();
    const tokenAmountStroops = ngnToTokenStroops(amountNgn, demoNgnRate);

    if (tokenAmountStroops <= BigInt(0)) {
      return NextResponse.json(
        { error: "Top-up amount is too small to convert to tokens." },
        { status: 400 }
      );
    }

    const wallet = await provisionUserWallet(user.id);

    const fundingRecord = await prisma.fundingRecord.create({
      data: {
        userId: user.id,
        amountNgn,
        tokenAmountStroops,
        exchangeRate: demoNgnRate,
        status: "PENDING",
      },
    });

    const txRecord = await prisma.transaction.create({
      data: {
        userId: user.id,
        type: "TOPUP",
        amountNgn,
        tokenAmountStroops,
        status: "PENDING",
        note: `Simulated NGN top-up (₦${amountNgn.toLocaleString()})`,
      },
    });

    try {
      const { txHash } = await mintSusuTokensToUser({
        userId: user.id,
        userPublicKey: wallet.publicKey,
        amountStroops: tokenAmountStroops,
      });

      const [, updatedTx] = await prisma.$transaction([
        prisma.fundingRecord.update({
          where: { id: fundingRecord.id },
          data: {
            txHash,
            status: "CONFIRMED",
          },
        }),
        prisma.transaction.update({
          where: { id: txRecord.id },
          data: {
            txHash,
            status: "CONFIRMED",
          },
        }),
      ]);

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
    } catch (mintError) {
      await prisma.$transaction([
        prisma.fundingRecord.update({
          where: { id: fundingRecord.id },
          data: { status: "FAILED" },
        }),
        prisma.transaction.update({
          where: { id: txRecord.id },
          data: { status: "FAILED" },
        }),
      ]);
      throw mintError;
    }
  } catch (error) {
    console.error("Top-up error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete wallet top-up.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}