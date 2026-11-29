"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FlaskConical,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BrandLogo } from "@/components/BrandLogo";
import { useSusu } from "@/lib/susuvaultStore";

export default function ProfilePage() {
  const router = useRouter();
  const { state, resetDemo } = useSusu();

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="space-y-3">
          <div className="md:hidden">
            <BrandLogo variant="inline" href="/dashboard" />
          </div>
          <div>
            <h1 className="text-[22px] md:text-2xl font-bold tracking-tight text-white">
              Profile
            </h1>
            <p className="text-xs md:text-sm text-slate-300 mt-0.5">
              Account settings and Stellar testnet identity.
            </p>
          </div>
        </header>

        <section className="rounded-2xl bg-[#38BDF8] text-[#0B1120] p-5 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0B1120] text-lg font-bold text-white">
            {state.user.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold truncate">
              {state.user.name}
            </h2>
            <p className="text-xs text-[#0B1120]/80 truncate">
              {state.user.email}
            </p>
            <p className="text-xs text-[#0B1120]/75 mt-0.5">
              {state.user.phone}
            </p>
          </div>
        </section>

        <section className="rounded-2xl bg-white text-[#0B1120] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0B4DFF]">
                <Wallet className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold">Stellar Testnet Wallet</p>
                <p className="text-xs font-mono text-slate-500">
                  {state.user.walletAddress}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              Testnet
            </span>
          </div>

          <div className="rounded-xl bg-[#E0F2FE] p-3 flex items-start gap-2.5 text-xs">
            <ShieldCheck className="h-4 w-4 text-[#0B4DFF] shrink-0 mt-0.5" />
            <span>
              Soroban smart contracts hold circle funds on Stellar Testnet.
              Freighter wallet signing connects directly to live testnet calls.
            </span>
          </div>
        </section>

        <section className="space-y-2.5">
          <Link
            href="/contract-check"
            className="flex items-center justify-between rounded-2xl bg-white text-[#0B1120] p-4 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <FlaskConical className="h-4 w-4 text-[#0B4DFF]" />
              Run Live Testnet Contract Check
            </span>
            <span className="text-xs text-[#0B4DFF]">Open →</span>
          </Link>

          <button
            type="button"
            onClick={resetDemo}
            className="w-full flex items-center justify-between rounded-2xl bg-slate-900 border border-slate-800 p-4 text-sm font-semibold text-white hover:bg-slate-800/80 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <RotateCcw className="h-4 w-4 text-[#38BDF8]" />
              Reset demo balances &amp; circles
            </span>
            <span className="text-xs text-slate-400">Restore defaults</span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-full flex items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-[#0B1120] hover:bg-slate-100 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </section>
      </div>
    </AppShell>
  );
}
