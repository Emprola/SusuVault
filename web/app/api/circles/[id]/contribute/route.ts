export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getCurrentUser } from "@/server/auth/sessions";
import {
  fetchWalletOverview,
  provisionUserWallet,
} from "@/server/wallet/service";
import {
  contributeOnChain,
  getCircleOnChain,
  getMemberOnChain,
} from "@/server/stellar/susuvault";
import { serializeCircleForFrontend } from "@/server/circles/mapper";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: circleId } = await context.params;
    const circle = await prisma.circle.findUnique({
      where: { id: circleId },
      include: {
        creator: { select: { id: true, fullName: true } },
        members: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                wallet: { select: { publicKey: true } },
              },
            },
          },
          orderBy: { payoutSlot: "asc" },
        },
      },
    });

    if (!circle) {
      return NextResponse.json({ error: "Circle not found." }, { status: 404 });
    }
    if (circle.onChainId === null) {
      return NextResponse.json(
        { error: "Circle is not deployed on-chain yet." },
        { status: 400 }
      );
    }
    if (circle.status !== "ACTIVE") {
      return NextResponse.json(
        {
          error:
            circle.status === "COMPLETED"
              ? "This circle has already completed all rounds."
              : "Circle is still forming and waiting for members.",
        },
        { status: 400 }
      );
    }

    const membership = circle.members.find((m) => m.userId === user.id);
    if (!membership) {
      return NextResponse.json(
        { error: "You are not a member of this circle." },
        { status: 403 }
      );
    }

    const wallet = await provisionUserWallet(user.id);
    const walletOverview = await fetchWalletOverview(user.id);

    if (walletOverview.availableNgn < circle.contributionNgn) {
      return NextResponse.json(
        {
          error: `Insufficient balance. You need ₦${circle.contributionNgn.toLocaleString()} (current balance: ₦${walletOverview.availableNgn.toLocaleString()}). Fund your wallet first.`,
        },
        { status: 400 }
      );
    }

    const beforeOnChain = await getCircleOnChain(circle.onChainId);
    const activeRound = beforeOnChain?.current_round ?? 1;

    const { roundCompletedAndPaidOut, txHash } = await contributeOnChain({
      memberUserId: user.id,
      memberPublicKey: wallet.publicKey,
      onChainCircleId: circle.onChainId,
    });

    const isFinalRound =
      roundCompletedAndPaidOut && activeRound >= circle.maxMembers;

    const payoutRecipientMember = roundCompletedAndPaidOut
      ? circle.members.find((m) => m.payoutSlot === activeRound)
      : undefined;

    await prisma.$transaction(async (tx) => {
      await tx.transaction.create({
        data: {
          userId: user.id,
          circleId: circle.id,
          type: "CONTRIBUTION",
          amountNgn: circle.contributionNgn,
          tokenAmountStroops: circle.tokenAmountStroops,
          txHash,
          status: "CONFIRMED",
          note: `${circle.name} · Round ${activeRound} contribution`,
        },
      });

      if (roundCompletedAndPaidOut && payoutRecipientMember) {
        const potNgn = circle.contributionNgn * circle.maxMembers;
        const potStroops =
          circle.tokenAmountStroops * BigInt(circle.maxMembers);

        await tx.transaction.create({
          data: {
            userId: payoutRecipientMember.userId,
            circleId: circle.id,
            type: "PAYOUT",
            amountNgn: potNgn,
            tokenAmountStroops: potStroops,
            txHash,
            status: "CONFIRMED",
            note: `${circle.name} · Round ${activeRound} pot payout`,
          },
        });
      }

      if (isFinalRound) {
        await tx.circle.update({
          where: { id: circle.id },
          data: { status: "COMPLETED" },
        });
      }
    });

    const afterOnChain = await getCircleOnChain(circle.onChainId);
    const memberStates: Record<
      string,
      Awaited<ReturnType<typeof getMemberOnChain>>
    > = {};
    await Promise.all(
      circle.members.map(async (m) => {
        const pubKey = m.user.wallet?.publicKey;
        if (pubKey) {
          memberStates[m.userId] = await getMemberOnChain(
            circle.onChainId!,
            pubKey
          );
        }
      })
    );

    const userTxs = await prisma.transaction.findMany({
      where: {
        circleId: circle.id,
        userId: user.id,
        status: "CONFIRMED",
      },
      select: { type: true, amountNgn: true },
    });

    const totalContributedNgn = userTxs
      .filter((t) => t.type === "CONTRIBUTION")
      .reduce((sum, t) => sum + t.amountNgn, 0);

    const payoutReceivedNgn = userTxs
      .filter((t) => t.type === "PAYOUT")
      .reduce((sum, t) => sum + t.amountNgn, 0);

    const updatedCircle = serializeCircleForFrontend(
      {
        ...circle,
        status: isFinalRound ? "COMPLETED" : circle.status,
      },
      user.id,
      {
        onChainCircle: afterOnChain,
        memberStates,
        totalContributedNgn,
        payoutReceivedNgn:
          payoutReceivedNgn > 0 ? payoutReceivedNgn : undefined,
      }
    );

    return NextResponse.json({
      circle: updatedCircle,
      txHash,
      roundCompletedAndPaidOut,
      payoutRecipientName: payoutRecipientMember?.user.fullName ?? null,
    });
  } catch (error) {
    console.error("Circle contribution error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete round contribution.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}