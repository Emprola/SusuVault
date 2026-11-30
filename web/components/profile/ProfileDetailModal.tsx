"use client";

import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import type { LiveWalletMeta } from "@/lib/susuvaultStore";
import type { UserProfile } from "@/lib/types";
import { ProfileSecuritySheet } from "./ProfileSecuritySheet";

export type ProfileSheetKey =
  | "contract"
  | "personal"
  | "verification"
  | "security"
  | "notifications"
  | "preferences"
  | "support";

interface ProfileDetailModalProps {
  activeSheet: ProfileSheetKey | null;
  user: UserProfile;
  walletMeta: LiveWalletMeta | null;
  circleCount: number;
  hideBalances: boolean;
  onToggleHideBalances: () => void;
  onCopyAddress: (addr: string) => void;
  onClose: () => void;
}

const SHEET_TITLES: Record<ProfileSheetKey, string> = {
  contract: "Contract & wallet activity",
  personal: "Personal information",
  verification: "Account verification",
  security: "Security & wallet protection",
  notifications: "Notification preferences",
  preferences: "App preferences",
  support: "Help and support",
};

export function ProfileDetailModal({
  activeSheet,
  user,
  walletMeta,
  circleCount,
  hideBalances,
  onToggleHideBalances,
  onCopyAddress,
  onClose,
}: ProfileDetailModalProps) {
  const [prefs, setPrefs] = useState({
    contributions: true,
    payouts: true,
    invites: true,
    security: true,
  });

  if (!activeSheet) return null;

  const publicKey =
    walletMeta?.publicKey || user.walletAddress || "Not provisioned yet";

  function togglePref(key: keyof typeof prefs) {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 text-[#0B1120] shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="profile-sheet-title" className="text-base font-bold">
            {SHEET_TITLES[activeSheet]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0B1120]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {(activeSheet === "contract" || activeSheet === "security") && (
          <ProfileSecuritySheet
            mode={activeSheet}
            publicKey={publicKey}
            walletMeta={walletMeta}
            onCopyAddress={onCopyAddress}
          />
        )}

        {activeSheet === "personal" && (
          <div className="rounded-2xl border border-slate-100 divide-y divide-slate-100 px-3.5 text-xs">
            <div className="flex justify-between py-3 gap-3">
              <span className="text-slate-500">Name</span>
              <span className="font-semibold">{user.name || "Not set"}</span>
            </div>
            <div className="flex justify-between py-3 gap-3">
              <span className="text-slate-500">Email</span>
              <span className="font-semibold truncate">{user.email || "Not set"}</span>
            </div>
            <div className="flex justify-between py-3 gap-3">
              <span className="text-slate-500">Phone number</span>
              <span className="font-semibold">{user.phone || "Not provided"}</span>
            </div>
          </div>
        )}

        {activeSheet === "verification" && (
          <div className="space-y-3 text-xs">
            <div className="rounded-2xl bg-emerald-50 p-3.5 flex items-center gap-2.5 text-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold">Verified account</p>
                <p className="text-[11px] text-emerald-700">
                  Identity and Stellar Testnet wallet provisioned.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-100 divide-y divide-slate-100 px-3.5">
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Wallet status</span>
                <span className="font-semibold text-emerald-600">
                  {walletMeta?.activated ? "Activated" : "Ready"}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500">Savings circles</span>
                <span className="font-semibold">{circleCount}</span>
              </div>
            </div>
          </div>
        )}

        {activeSheet === "notifications" && (
          <div className="rounded-2xl border border-slate-100 divide-y divide-slate-100 px-3.5 text-xs">
            {(
              [
                ["contributions", "Contribution reminders"],
                ["payouts", "Payout alerts"],
                ["invites", "Circle invitations"],
                ["security", "Security notices"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between py-3 cursor-pointer">
                <span className="font-medium text-[#0B1120]">{label}</span>
                <input
                  type="checkbox"
                  checked={prefs[key]}
                  onChange={() => togglePref(key)}
                  className="h-4 w-4 accent-[#0B4DFF]"
                />
              </label>
            ))}
          </div>
        )}

        {activeSheet === "preferences" && (
          <div className="rounded-2xl border border-slate-100 divide-y divide-slate-100 px-3.5 text-xs">
            <label className="flex items-center justify-between py-3 cursor-pointer">
              <span className="font-medium text-[#0B1120]">Hide wallet balances</span>
              <input
                type="checkbox"
                checked={hideBalances}
                onChange={onToggleHideBalances}
                className="h-4 w-4 accent-[#0B4DFF]"
              />
            </label>
            <div className="flex justify-between py-3">
              <span className="text-slate-500">Display currency</span>
              <span className="font-semibold">NGN (₦)</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate-500">Network</span>
              <span className="font-semibold">Stellar Testnet</span>
            </div>
          </div>
        )}

        {activeSheet === "support" && (
          <div className="space-y-3 text-xs">
            <p className="leading-relaxed text-slate-600">
              Need help with a savings circle, contribution confirmation, or
              wallet funding? Reach our support desk anytime.
            </p>
            <div className="rounded-2xl bg-slate-50 p-3.5 space-y-1.5">
              <p className="font-bold text-[#0B1120]">SusuVault Support</p>
              <p className="text-slate-600">Email: support@susuvault.com</p>
              <p className="text-slate-500">Typical response time: under 2 hours</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
