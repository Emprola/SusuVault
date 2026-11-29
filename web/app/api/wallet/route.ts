export const dynamic = "force-dynamic";

import { NextResponse, connection } from "next/server";
import { getCurrentUser } from "@/server/auth/sessions";
import { fetchWalletOverview } from "@/server/wallet/service";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const wallet = await fetchWalletOverview(user.id);
    return NextResponse.json({ wallet }, { status: 200 });
  } catch (error) {
    console.error("Wallet lookup error:", error);
    return NextResponse.json(
      { error: "Unable to load wallet details." },
      { status: 500 }
    );
  }
}