"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { generateMockTxHash, getFirstName } from "./format";
import {
  applyContribution,
  buildJoinedCircle,
  buildNewCircle,
  commitState,
  getClientSnapshot,
  getServerSnapshot,
  resetStoredState,
  subscribeStore,
} from "./store-actions";
import type {
  ActionResult,
  CreateCircleInput,
  SusuState,
  UserProfile,
} from "./types";

interface SusuContextValue {
  state: SusuState;
  hideBalances: boolean;
  toast: string | null;
  toggleHideBalances: () => void;
  showToast: (message: string) => void;
  setUserProfile: (profile: Partial<UserProfile>) => void;
  demoAsRiskiyat: () => void;
  contributeToCircle: (circleId: string) => ActionResult;
  createCircle: (input: CreateCircleInput) => ActionResult;
  joinCircle: (inviteCode: string) => ActionResult;
  addMoney: (amount: number) => ActionResult;
  withdrawMoney: (amount: number) => ActionResult;
  resetDemo: () => void;
}

const SusuContext = createContext<SusuContextValue | null>(null);

export function SusuProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );
  const [hideBalances, setHideBalances] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3200);
  }, []);

  const toggleHideBalances = useCallback(() => {
    setHideBalances((prev) => !prev);
  }, []);

  const setUserProfile = useCallback((profile: Partial<UserProfile>) => {
    const curr = getClientSnapshot();
    commitState({
      ...curr,
      user: {
        ...curr.user,
        ...profile,
        name: profile.name ? getFirstName(profile.name) : curr.user.name,
      },
    });
  }, []);

  const demoAsRiskiyat = useCallback(() => {
    resetStoredState();
    showToast("Signed in to Riskiyat's demo vault");
  }, [showToast]);

  const contributeToCircle = useCallback(
    (circleId: string): ActionResult => {
      const outcome = applyContribution(getClientSnapshot(), circleId);
      if ("error" in outcome) {
        showToast(outcome.error);
        return { ok: false, message: outcome.error };
      }
      commitState(outcome.nextState);
      showToast(`Contribution sent on Stellar Testnet (${outcome.txHash})`);
      return { ok: true, message: "Contribution successful." };
    },
    [showToast]
  );

  const createCircle = useCallback(
    (input: CreateCircleInput): ActionResult => {
      if (!input.name.trim()) return { ok: false, message: "Enter a circle name." };
      if (input.contribution < 1000) {
        return { ok: false, message: "Minimum contribution is ₦1,000." };
      }
      const curr = getClientSnapshot();
      const circle = buildNewCircle(input, curr.user.name);
      commitState({ ...curr, circles: [circle, ...curr.circles] });
      showToast(`Created "${circle.name}" · Code ${circle.inviteCode}`);
      return { ok: true, message: `Created "${circle.name}".` };
    },
    [showToast]
  );

  const joinCircle = useCallback(
    (inviteCode: string): ActionResult => {
      const code = inviteCode.trim().toUpperCase();
      if (!code) return { ok: false, message: "Enter an invite code." };
      const curr = getClientSnapshot();
      if (curr.circles.some((c) => c.inviteCode === code)) {
        return { ok: false, message: "You are already in this circle." };
      }
      const joined = buildJoinedCircle(code, curr.user.name);
      commitState({ ...curr, circles: [joined, ...curr.circles] });
      showToast(`Joined ${joined.name}`);
      return { ok: true, message: `Joined ${joined.name}.` };
    },
    [showToast]
  );

  const updateWallet = useCallback(
    (amount: number, direction: "credit" | "debit"): ActionResult => {
      if (!Number.isFinite(amount) || amount < 500) {
        return { ok: false, message: "Enter at least ₦500." };
      }
      const curr = getClientSnapshot();
      if (direction === "debit" && amount > curr.walletBalance) {
        return { ok: false, message: "Amount exceeds available balance." };
      }
      const txHash = generateMockTxHash();
      const delta = direction === "credit" ? amount : -amount;
      commitState({
        ...curr,
        walletBalance: curr.walletBalance + delta,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            title: direction === "credit" ? "Wallet funding" : "Wallet withdrawal",
            subtitle:
              direction === "credit"
                ? "Just now · Instant deposit"
                : "Just now · Bank payout",
            amount,
            direction,
            txHash,
          },
          ...curr.transactions,
        ],
      });
      const verb = direction === "credit" ? "Funded" : "Withdrew";
      showToast(`${verb} ₦${amount.toLocaleString("en-NG")} (${txHash})`);
      return { ok: true, message: "Done." };
    },
    [showToast]
  );

  const addMoney = useCallback(
    (amount: number) => updateWallet(amount, "credit"),
    [updateWallet]
  );

  const withdrawMoney = useCallback(
    (amount: number) => updateWallet(amount, "debit"),
    [updateWallet]
  );

  const resetDemo = useCallback(() => {
    resetStoredState();
    showToast("Demo reset to Riskiyat's defaults");
  }, [showToast]);

  const value = useMemo<SusuContextValue>(
    () => ({
      state,
      hideBalances,
      toast,
      toggleHideBalances,
      showToast,
      setUserProfile,
      demoAsRiskiyat,
      contributeToCircle,
      createCircle,
      joinCircle,
      addMoney,
      withdrawMoney,
      resetDemo,
    }),
    [
      state,
      hideBalances,
      toast,
      toggleHideBalances,
      showToast,
      setUserProfile,
      demoAsRiskiyat,
      contributeToCircle,
      createCircle,
      joinCircle,
      addMoney,
      withdrawMoney,
      resetDemo,
    ]
  );

  return <SusuContext.Provider value={value}>{children}</SusuContext.Provider>;
}

export function useSusu(): SusuContextValue {
  const ctx = useContext(SusuContext);
  if (!ctx) throw new Error("useSusu must be used inside SusuProvider");
  return ctx;
}
