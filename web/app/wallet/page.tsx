"use client";

import { useState } from "react";
import { ArrowUpRight, Eye, EyeOff, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BrandLogo } from "@/components/BrandLogo";
import { LockedFundsList } from "@/components/LockedFundsList";
import { TransactionList } from "@/components/TransactionList";
import { WalletModal } from "@/components/WalletModal";
import { formatNaira } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";

function splitNaira(amount: number): [string, string] {
  const formatted = formatNaira(amount, true);
  const dotIdx = formatted.lastIndexOf(".");
  if (dotIdx === -1) return [formatted, ""];
  return [formatted.slice(0, dotIdx), formatted.slice(dotIdx)];
}

export default function WalletPage() {
  const { state, isHydrating, hideBalances, toggleHideBalances } = useSusu();
  const [modal, setModal] = useState<"add" | "withdraw" | null>(null);
  const [showAllTx, setShowAllTx] = useState(false);

  const totalLocked = state.lockedFunds.reduce(
    (sum, item) => sum + item.amount,
    0
  );
  const visibleTransactions = showAllTx
    ? state.transactions
    : state.transactions.slice(0, 5);
  const [balMajor, balKobo] = splitNaira(state.walletBalance);

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="space-y-3">
          <div className="md:hidden">
            <BrandLogo variant="inline" href="/dashboard" />
          </div>
          <div>
            <h1 className="text-[22px] md:text-2xl font-bold tracking-[-0.025em] text-white">
              My wallet
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-0.5">
              Here&apos;s an overview of your wallet activities.
            </p>
          </div>
        </header>

        {/* Bespoke Cobalt-to-Ocean Vault Balance Card */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B4DFF] via-[#0E56E8] to-[#0284C7] p-5 sm:p-6 text-white ring-1 ring-inset ring-white/20 shadow-[0_20px_50px_-15px_rgba(11,77,255,0.45)] space-y-5">
          <div aria-hidden="true" className="bg-vault-grid pointer-events-none absolute inset-0 opacity-70" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-white/10 blur-2xl"
          />

          <div className="relative flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-100/85">
                Available wallet balance
              </p>
              {isHydrating ? (
                <div
                  aria-label="Loading available balance"
                  className="mt-1.5 h-9 w-48 animate-pulse rounded-xl bg-white/20"
                />
              ) : (
                <p className="mt-1 font-display text-3xl sm:text-[34px] font-extrabold tracking-[-0.03em] leading-tight tabular-nums">
                  {hideBalances ? (
                    "••••••••"
                  ) : (
                    <>
                      {balMajor}
                      <span className="text-lg sm:text-xl font-bold text-blue-100/70">
                        {balKobo}
                      </span>
                    </>
                  )}
                </p>
              )}
              <p className="text-xs text-blue-100/80 mt-0.5">
                Funds currently available to use or withdraw
              </p>
            </div>
            <button
              type="button"
              onClick={toggleHideBalances}
              aria-label={hideBalances ? "Show balances" : "Hide balances"}
              className="fintech-press rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
            >
              {hideBalances ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="relative border-t border-white/15 pt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] font-medium text-blue-100/80">
                Pending
              </p>
              {isHydrating ? (
                <div className="mt-1.5 h-5 w-24 animate-pulse rounded-md bg-white/20" />
              ) : (
                <p className="text-base font-extrabold mt-0.5 tabular-nums">
                  {hideBalances ? "••••••" : formatNaira(state.pendingBalance)}
                </p>
              )}
            </div>
            <div className="border-l border-white/15 pl-4">
              <p className="text-[11px] font-medium text-blue-100/80">Locked</p>
              {isHydrating ? (
                <div className="mt-1.5 h-5 w-24 animate-pulse rounded-md bg-white/20" />
              ) : (
                <p className="text-base font-extrabold mt-0.5 tabular-nums">
                  {hideBalances ? "••••••" : formatNaira(totalLocked)}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setModal("add")}
            className="fintech-press rounded-2xl bg-[#0B4DFF] text-white py-3.5 px-3 flex flex-col items-center justify-center gap-1.5 ring-1 ring-inset ring-white/20 hover:bg-[#195BFF] shadow-lg shadow-[#0B4DFF]/25"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#38BDF8]">
              <Plus className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-semibold">Add money</span>
          </button>

          <button
            type="button"
            onClick={() => setModal("withdraw")}
            className="fintech-press rounded-2xl border border-white/[0.08] bg-[#111A2E]/90 text-white py-3.5 px-3 flex flex-col items-center justify-center gap-1.5 ring-1 ring-inset ring-white/[0.05] hover:border-[#38BDF8]/40 hover:bg-[#152038]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#38BDF8]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <span className="text-xs font-semibold">Withdraw</span>
          </button>
        </section>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Locked funds</h2>
            <span className="text-[11px] text-[#38BDF8]">
              Tap info icon to learn why
            </span>
          </div>
          <LockedFundsList
            items={state.lockedFunds}
            hideBalances={hideBalances}
          />
        </section>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Recent transactions
            </h2>
            {state.transactions.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllTx((prev) => !prev)}
                className="text-xs font-medium text-[#38BDF8] hover:underline"
              >
                {showAllTx ? "Show less" : "See all"}
              </button>
            )}
          </div>
          <TransactionList
            transactions={visibleTransactions}
            hideBalances={hideBalances}
          />
        </section>
      </div>

      <WalletModal mode={modal} onClose={() => setModal(null)} />
    </AppShell>
  );
}
