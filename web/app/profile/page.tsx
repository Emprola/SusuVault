"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChevronRight,
  Headphones,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { BrandLogo } from "@/components/BrandLogo";
import {
  ProfileDetailModal,
  type ProfileSheetKey,
} from "@/components/profile/ProfileDetailModal";
import { getInitials } from "@/lib/format";
import { useSusu } from "@/lib/susuvaultStore";

const SETTINGS_ROWS: Array<{
  key: ProfileSheetKey;
  title: string;
  subtitle: string;
  icon: typeof User;
}> = [
  { key: "personal", title: "Personal information", subtitle: "Manage your profile details", icon: User },
  { key: "verification", title: "Account verification", subtitle: "View your verification status", icon: ShieldCheck },
  { key: "security", title: "Security", subtitle: "Password and wallet protection", icon: Lock },
  { key: "notifications", title: "Notifications", subtitle: "Manage your notification preferences", icon: Bell },
  { key: "preferences", title: "Preferences", subtitle: "Manage your app experience", icon: SlidersHorizontal },
  { key: "support", title: "Help and support", subtitle: "Get assistance with your account", icon: Headphones },
];

export default function ProfilePage() {
  const router = useRouter();
  const {
    state,
    walletMeta,
    hideBalances,
    toggleHideBalances,
    setUserProfile,
    showToast,
  } = useSusu();
  const [activeSheet, setActiveSheet] = useState<ProfileSheetKey | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName = state.user.name || "SusuVault Member";
  const reliabilityScores = state.circles
    .map((c) => c.schedule.find((s) => s.isCurrentUser)?.reliabilityScore)
    .filter((score): score is number => typeof score === "number");
  const avgReliability =
    reliabilityScores.length > 0
      ? Math.round(
          reliabilityScores.reduce((sum, s) => sum + s, 0) /
            reliabilityScores.length
        )
      : 100;

  function handleCopyAddress(address: string) {
    navigator.clipboard?.writeText(address).catch(() => {});
    showToast("Copied Stellar public address");
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Continue redirect even if logout network call fails
    } finally {
      setUserProfile({ name: "", email: "", phone: "", walletAddress: "" });
      router.push("/");
      router.refresh();
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="space-y-2.5">
          <div className="md:hidden">
            <BrandLogo variant="inline" href="/dashboard" />
          </div>
          <h1 className="text-[22px] md:text-2xl font-bold tracking-tight text-white">
            Profile
          </h1>
        </header>

        {/* Centred avatar + identity */}
        <section className="flex flex-col items-center text-center space-y-2.5 pt-1">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#38BDF8]/30 bg-gradient-to-br from-[#E0F2FE] to-[#BAE6FD] font-display text-3xl font-extrabold text-[#0B4DFF] shadow-lg shadow-sky-500/15">
            {getInitials(displayName)}
          </div>
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-white">
              {displayName}
            </h2>
            {state.user.email && (
              <p className="text-xs text-slate-400">{state.user.email}</p>
            )}
          </div>
          <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            Verified account
          </span>
        </section>

        {/* Good standing card */}
        <section className="rounded-2xl border border-white/10 bg-[#111A2E]/90 p-4 sm:p-5 text-white ring-1 ring-inset ring-white/[0.05] space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold tracking-[-0.02em]">
                Good standing
              </h3>
              <span className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#38BDF8] tabular-nums">
                {avgReliability}% score
              </span>
            </div>
            <ShieldCheck
              className="h-5 w-5 shrink-0 text-[#38BDF8]"
              aria-hidden="true"
            />
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            Your savings activity and completed commitments contribute to your
            reliability record.
          </p>
          <button
            type="button"
            onClick={() => setActiveSheet("contract")}
            className="inline-flex items-center gap-0.5 pt-0.5 text-xs font-bold text-[#38BDF8] hover:underline"
          >
            View contract activity
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </section>

        {/* Grouped settings card */}
        <section className="rounded-2xl border border-[#0B4DFF]/10 bg-[#F7F9FF] text-[#0B1120] divide-y divide-[#0B4DFF]/8 shadow-[0_12px_32px_rgba(11,77,255,0.10)] overflow-hidden">
          {SETTINGS_ROWS.map(({ key, title, subtitle, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveSheet(key)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#EDF3FF]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF0FF] text-[#0B4DFF]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B1120] truncate">
                    {title}
                  </p>
                  <p className="text-xs text-slate-600 truncate">{subtitle}</p>
                </div>
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
            </button>
          ))}
        </section>

        {/* Full-width red Log out pill */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full rounded-full bg-[#DC2626] py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
        >
          {loggingOut ? "Logging out..." : "Log out"}
        </button>
      </div>

      <ProfileDetailModal
        activeSheet={activeSheet}
        user={state.user}
        walletMeta={walletMeta}
        circleCount={state.circles.length}
        hideBalances={hideBalances}
        onToggleHideBalances={toggleHideBalances}
        onCopyAddress={handleCopyAddress}
        onClose={() => setActiveSheet(null)}
      />
    </AppShell>
  );
}
