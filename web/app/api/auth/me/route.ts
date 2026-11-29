export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getCurrentUser } from "@/server/auth/sessions";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("Session lookup error:", error);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}