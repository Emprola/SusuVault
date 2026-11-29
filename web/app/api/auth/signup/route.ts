import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { hashPassword } from "@/server/auth/password";
import { setSessionCookie } from "@/server/auth/sessions";
import { provisionUserWallet } from "@/server/wallet/service";

const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .optional()
      .or(z.literal("")),
    phone: z.string().trim().optional().or(z.literal("")),
    password: z.string().min(8, "Password must be at least 8 characters."),
  })
  .refine((data) => Boolean(data.email) || Boolean(data.phone), {
    message: "Please provide either an email address or a phone number.",
    path: ["email"],
  });

function normalizePhone(raw?: string): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^\d+]/g, "");
  return cleaned.length >= 7 ? cleaned : null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid signup details.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const email = parsed.data.email || null;
    const phone = normalizePhone(parsed.data.phone);

    if (!email && !phone) {
      return NextResponse.json(
        { error: "Please provide a valid email address or phone number." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          ...(email ? [{ email }] : []),
          ...(phone ? [{ phone }] : []),
        ],
      },
      select: { id: true, email: true, phone: true },
    });

    if (existingUser) {
      const conflictField =
        email && existingUser.email === email
          ? "An account with this email already exists."
          : "An account with this phone number already exists.";
      return NextResponse.json({ error: conflictField }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const createdUser = await prisma.user.create({
      data: {
        fullName: parsed.data.fullName,
        email,
        phone,
        passwordHash,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        createdAt: true,
      },
    });

    const wallet = await provisionUserWallet(createdUser.id);

    await setSessionCookie(createdUser.id);

    return NextResponse.json(
      {
        user: {
          ...createdUser,
          wallet,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}