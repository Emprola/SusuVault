import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { getCurrentUser } from "@/server/auth/sessions";
import { provisionUserWallet } from "@/server/wallet/service";
import { joinCircleOnChain } from "@/server/stellar/susuvault";
import { serializeCircleForFrontend } from "@/server/circles/mapper";

const joinSchema = z.object({
  inviteCode: z.string().trim().min(3, "Enter a valid invite code."),
});

function normalizeInviteCode(raw: string): string {
  const withoutTrailingSlash = raw.trim().replace(/\/+$/, "");
  const lastSegment = withoutTrailingSlash.includes("/")
    ? withoutTrailingSlash.split("/").pop() ?? withoutTrailingSlash
    : withoutTrailingSlash;
  return lastSegment.trim().toUpperCase();
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = joinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Enter an invite code." },
        { status: 400 }
      );
    }

    const code = normalizeInviteCode(parsed.data.inviteCode);
    if (!code) {
      return NextResponse.json(
        { error: "Enter a valid invite code." },
        { status: 400 }
      );
    }

    const circle = await prisma.circle.findUnique({
      where: { inviteCode: code },
      include: {
        creator: { select: { id: true, fullName: true } },
        members: {
          include: { user: { select: { id: true, fullName: true } } },
          orderBy: { payoutSlot: "asc" },
        },
      },
    });

    if (!circle) {
      return NextResponse.json(
        { error: "No circle found with that invite code." },
        { status: 404 }
      );
    }

    const alreadyMember = circle.members.some((m) => m.userId === user.id);
    if (alreadyMember) {
      return NextResponse.json(
        {
          error: "You are already a member of this circle.",
          circle: serializeCircleForFrontend(circle, user.id),
        },
        { status: 409 }
      );
    }

    if (circle.status !== "FORMING") {
      return NextResponse.json(
        { error: "This circle is no longer open for new members." },
        { status: 400 }
      );
    }

    if (circle.members.length >= circle.maxMembers) {
      return NextResponse.json(
        { error: "This circle is already full." },
        { status: 400 }
      );
    }

    const wallet = await provisionUserWallet(user.id);
    let becameActive = circle.members.length + 1 >= circle.maxMembers;

    if (circle.onChainId !== null) {
      const chainRes = await joinCircleOnChain({
        memberUserId: user.id,
        memberPublicKey: wallet.publicKey,
        onChainCircleId: circle.onChainId,
      });
      becameActive = chainRes.activated || becameActive;
    }

    const nextSlot = circle.members.length + 1;

    const updatedCircle = await prisma.circle.update({
      where: { id: circle.id },
      data: {
        status: becameActive ? "ACTIVE" : "FORMING",
        members: {
          create: {
            userId: user.id,
            payoutSlot: nextSlot,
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

    return NextResponse.json({
      circle: serializeCircleForFrontend(updatedCircle, user.id),
    });
  } catch (error) {
    console.error("Join circle error:", error);
    const message =
      error instanceof Error ? error.message : "Unable to join circle.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}