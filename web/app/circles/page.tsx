"use client";

import Link from "next/link";
import { useState } from "react";
import { Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BrandLogo } from "@/components/BrandLogo";
import { CircleCard } from "@/components/CircleCard";
import { CircleModals } from "@/components/CircleModals";
import { NotificationBell } from "@/components/NotificationBell";
import { padCount } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";
import type { CircleStatus } from "@/lib/types";

type FilterTab = "all" | CircleStatus;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

export default function CirclesPage() {
  const { state } = useSusu();
  const [filter, setFilter] = useState<FilterTab>("all");
  const [modal, setModal] = useState<"create" | "join" | null>(null);

  const totalCount = state.circles.length;
  const activeCount = state.circles.filter((c) => c.status === "active").length;
  const completedCount = state.circles.filter(
    (c) => c.status === "completed"
  ).length;

  const filtered =
    filter === "all"
      ? state.circles
      : state.circles.filter((c) => c.status === filter);

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="space-y-3">
          <div className="md:hidden">
            <BrandLogo variant="inline" href="/dashboard" />
          </div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[22px] md:text-2xl font-bold tracking-tight text-white">
                My circles
              </h1>
              <p className="text-xs md:text-sm text-slate-300 mt-0.5">
                Manage your circles in one place
              </p>
            </div>
            <NotificationBell />
          </div>
        </header>

        <section className="grid grid-cols-3 gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <p className="text-xs text-slate-400">Total</p>
            <p className="text-xl font-extrabold text-white mt-0.5">
              {padCount(totalCount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Active</p>
            <p className="text-xl font-extrabold text-white mt-0.5">
              {padCount(activeCount)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Completed</p>
            <p className="text-xl font-extrabold text-white mt-0.5">
              {padCount(completedCount)}
            </p>
          </div>
        </section>

        <section className="space-y-3.5">
          <h2 className="text-sm font-semibold text-white">
            Your savings circles
          </h2>

          <div
            role="tablist"
            aria-label="Filter circles"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {FILTER_TABS.map((tab) => {
              const selected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors shrink-0 ${
                    selected
                      ? "bg-[#0B4DFF] text-white"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-white">
                No {filter} circles yet
              </p>
              <p className="text-xs text-slate-400">
                Create a new savings circle or join one using an invite code.
              </p>
              <button
                type="button"
                onClick={() => setModal("join")}
                className="rounded-full bg-[#0B4DFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0940D6]"
              >
                Join a circle
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filtered.map((circle) => (
                <CircleCard key={circle.id} circle={circle} />
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#38BDF8]/20 bg-gradient-to-br from-[#111A2E] to-[#152038] text-white p-4 space-y-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#38BDF8]">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold">Ready to save with others?</h3>
              <p className="text-xs text-slate-300">
                Create a new circle or join one by invitation.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/circles/create"
              className="rounded-full bg-[#0B4DFF] py-2.5 text-center text-xs font-semibold text-white hover:bg-[#0940D6] transition-colors"
            >
              Create circle
            </Link>
            <button
              type="button"
              onClick={() => setModal("join")}
              className="rounded-full border border-[#38BDF8]/20 bg-[#38BDF8]/10 py-2.5 text-xs font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/15 transition-colors"
            >
              Join circle
            </button>
          </div>
        </section>
      </div>

      <CircleModals mode={modal} onClose={() => setModal(null)} />
    </AppShell>
  );
}
