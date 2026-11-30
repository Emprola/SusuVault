export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getCurrentUser } from "@/server/auth/sessions";
import { getServerConfig } from "@/server/env";
import { provisionUserWallet } from "@/server/wallet/service";
import { ngnToTokenStroops } from "@/server/stellar/token";
import {
  createCircleOnChain,
  getCircleOnChain,
  getMemberOnChain,
  joinCircleOnChain,
} from "@/server/stellar/susuvault";
import { serializeCircleForFrontend } from "@/server/circles/mapper";

const createCircleSchema = z.object({
  name: z.string().trim().min(2, "Enter a circle name.").max(80),
  description: z.string().trim().max(300).optional(),
  members: z.number().int().min(3, "Minimum 3 members.").max(10, "Maximum 10 members."),
  contribution: z.number().int().min(500, "Minimum contribution is ₦500."),
  frequency: z.enum(["weekly", "biweekly", "monthly", "custom"]).default("weekly"),
  roundDurationSeconds: z.number().int().min(60).default(604800),
  joinDeadline: z.string().optional(),
});

function generateInviteCode(name: string): string {
  const prefix = name
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 4)
    .padEnd(4, "S");
  const suffix = crypto.randomInt(1000, 9999);
  return `${prefix}-${suffix}`;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const circles = await prisma.circle.findMany({
      where: {
        OR: [
          { creatorId: user.id },
          { members: { some: { userId: user.id } } },
        ],
      },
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
        transactions: {
          where: { userId: user.id, status: "CONFIRMED" },
          select: { type: true, amountNgn: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const enrichedCircles = await Promise.all(
      circles.map(async (c) => {
        let onChainCircle = null;
        const memberStates: Record<
          string,
          Awaited<ReturnType<typeof getMemberOnChain>>
        > = {};

        if (c.onChainId !== null) {
          onChainCircle = await getCircleOnChain(c.onChainId);
          await Promise.all(
            c.members.map(async (m) => {
              const pubKey = m.user.wallet?.publicKey;
              if (pubKey) {
                memberStates[m.userId] = await getMemberOnChain(
                  c.onChainId!,
                  pubKey
                );
              }
            })
          );
        }

        const totalContributedNgn = c.transactions
          .filter((t) => t.type === "CONTRIBUTION")
          .reduce((sum, t) => sum + t.amountNgn, 0);

        const payoutReceivedNgn = c.transactions
          .filter((t) => t.type === "PAYOUT")
          .reduce((sum, t) => sum + t.amountNgn, 0);

        return serializeCircleForFrontend(c, user.id, {
          onChainCircle,
          memberStates,
          totalContributedNgn,
          payoutReceivedNgn:
            payoutReceivedNgn > 0 ? payoutReceivedNgn : undefined,
        });
      })
    );

    return NextResponse.json({ circles: enrichedCircles });
  } catch (error) {
    console.error("Fetch circles error:", error);
    return NextResponse.json(
      { error: "Unable to load circles." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createCircleSchema.safeParse({
      ...body,
      members: Number(body.members),
      contribution: Number(body.contribution),
      roundDurationSeconds: Number(body.roundDurationSeconds ?? 604800),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid circle details." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const { demoNgnRate } = getServerConfig();
    const tokenAmountStroops = ngnToTokenStroops(input.contribution, demoNgnRate);
    const wallet = await provisionUserWallet(user.id);

    const nowUnix = Math.floor(Date.now() / 1000);
    let joinDeadlineUnix = nowUnix + 7 * 24 * 60 * 60;
    if (input.joinDeadline) {
      const parsedDate = Date.parse(input.joinDeadline);
      if (
        !Number.isNaN(parsedDate) &&
        Math.floor(parsedDate / 1000) > nowUnix + 120
      ) {
        joinDeadlineUnix = Math.floor(parsedDate / 1000);
      }
    }

    const { onChainCircleId, txHash } = await createCircleOnChain({
      creatorUserId: user.id,
      creatorPublicKey: wallet.publicKey,
      contributionStroops: tokenAmountStroops,
      maxMembers: input.members,
      joinDeadlineUnix,
      roundDurationSeconds: input.roundDurationSeconds,
    });

    await joinCircleOnChain({
      memberUserId: user.id,
      memberPublicKey: wallet.publicKey,
      onChainCircleId,
    });

    const frequencyDays =
      input.frequency === "weekly"
        ? 7
        : input.frequency === "biweekly"
        ? 14
        : input.frequency === "monthly"
        ? 30
        : Math.max(1, Math.round(input.roundDurationSeconds / 86400));

    let inviteCode = generateInviteCode(input.name);
    for (let i = 0; i < 5; i += 1) {
      const exists = await prisma.circle.findUnique({ where: { inviteCode } });
      if (!exists) break;
      inviteCode = generateInviteCode(input.name);
    }

    const created = await prisma.circle.create({
      data: {
        onChainId: onChainCircleId,
        inviteCode,
        name: input.name,
        description: input.description || null,
        contributionNgn: input.contribution,
        tokenAmountStroops,
        frequencyDays,
        maxMembers: input.members,
        status: "FORMING",
        creatorId: user.id,
        txHash,
        members: {
          create: {
            userId: user.id,
            payoutSlot: 1,
            status: "ACTIVE",
          },
        },
      },
      include: {
        creator: { select: { id: true, fullName: true } },
        members: {
          include: { user: { select: { id: true, fullName: true } } },
          orderBy: { payoutSlot: "asc" },
        },
      },
    });

    return NextResponse.json(
      {
        circle: serializeCircleForFrontend(created, user.id),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create circle error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create circle.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}