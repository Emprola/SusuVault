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

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="space-y-3">
          <div className="md:hidden">
            <BrandLogo variant="inline" href="/dashboard" />
          </div>
          <div>
            <h1 className="text-[22px] md:text-2xl font-bold tracking-tight text-white">
              My wallet
            </h1>
            <p className="text-xs md:text-sm text-slate-300 mt-0.5">
              Here&apos;s an overview of your wallet activities.
            </p>
          </div>
        </header>

        <section className="rounded-2xl bg-[#38BDF8] text-[#0B1120] p-5 space-y-4 shadow-xl shadow-sky-500/10">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#0B1120]/80">
                Available wallet balance
              </p>
              {isHydrating ? (
                <div
                  aria-label="Loading available balance"
                  className="mt-1.5 h-8 w-44 animate-pulse rounded-lg bg-[#0B1120]/15"
                />
              ) : (
                <p className="text-[28px] font-extrabold tracking-tight leading-tight mt-0.5">
                  {hideBalances ? "••••••••" : formatNaira(state.walletBalance)}
                </p>
              )}
              <p className="text-[11px] text-[#0B1120]/75 mt-0.5">
                Funds currently available to use or withdraw
              </p>
            </div>
            <button
              type="button"
              onClick={toggleHideBalances}
              aria-label={hideBalances ? "Show balances" : "Hide balances"}
              className="rounded-full p-2 text-[#0B1120]/80 hover:bg-[#0B1120]/10 transition-colors"
            >
              {hideBalances ? (
                <Eye className="h-5 w-5" />
              ) : (
                <EyeOff className="h-5 w-5" />
              )}
            </button>
          </div>

          <div className="border-t border-[#0B1120]/15 pt-3.5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] font-medium text-[#0B1120]/80">
                Pending
              </p>
              {isHydrating ? (
                <div className="mt-1.5 h-5 w-24 animate-pulse rounded-md bg-[#0B1120]/15" />
              ) : (
                <p className="text-base font-extrabold mt-0.5">
                  {hideBalances ? "••••••" : formatNaira(state.pendingBalance)}
                </p>
              )}
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#0B1120]/80">
                Locked
              </p>
              {isHydrating ? (
                <div className="mt-1.5 h-5 w-24 animate-pulse rounded-md bg-[#0B1120]/15" />
              ) : (
                <p className="text-base font-extrabold mt-0.5">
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
            className="rounded-xl bg-[#0B4DFF] text-white py-3.5 px-3 flex flex-col items-center justify-center gap-1.5 hover:bg-[#0940D6] transition-colors shadow-md shadow-[#0B4DFF]/20"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0B4DFF]">
              <Plus className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <span className="text-xs font-semibold">Add money</span>
          </button>

          <button
            type="button"
            onClick={() => setModal("withdraw")}
            className="rounded-xl bg-[#BAE6FD] text-[#0B1120] py-3.5 px-3 flex flex-col items-center justify-center gap-1.5 hover:bg-[#E0F2FE] transition-colors"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0B1120]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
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