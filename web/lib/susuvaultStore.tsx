"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
  WalletTransaction,
} from "./types";

export interface LiveWalletMeta {
  publicKey: string;
  network: string;
  activated: boolean;
  xlmBalance: string;
  susuTokenStroops: string;
  demoNgnRate: number;
}

interface BackendTransaction {
  id: string;
  type: "TOPUP" | "CONTRIBUTION" | "PAYOUT" | "REFUND" | "DEBT_SETTLEMENT";
  amountNgn: number;
  tokenAmountStroops: string;
  txHash: string | null;
  status: "PENDING" | "CONFIRMED" | "FAILED";
  note: string | null;
  createdAt: string;
}

interface SusuContextValue {
  state: SusuState;
  walletMeta: LiveWalletMeta | null;
  isHydrating: boolean;
  hideBalances: boolean;
  toast: string | null;
  toggleHideBalances: () => void;
  showToast: (message: string) => void;
  setUserProfile: (profile: Partial<UserProfile>) => void;
  refreshWallet: () => Promise<void>;
  demoAsRiskiyat: () => void;
  contributeToCircle: (circleId: string) => ActionResult;
  createCircle: (input: CreateCircleInput) => ActionResult;
  joinCircle: (inviteCode: string) => ActionResult;
  addMoney: (amount: number) => Promise<ActionResult>;
  withdrawMoney: (amount: number) => ActionResult;
  resetDemo: () => void;
}

const SusuContext = createContext<SusuContextValue | null>(null);

function mapBackendTransaction(tx: BackendTransaction): WalletTransaction {
  const titleMap: Record<BackendTransaction["type"], string> = {
    TOPUP: "Wallet funding",
    CONTRIBUTION: "Circle contribution",
    PAYOUT: "Circle payout",
    REFUND: "Security deposit refund",
    DEBT_SETTLEMENT: "Debt settlement",
  };

  const directionMap: Record<
    BackendTransaction["type"],
    WalletTransaction["direction"]
  > = {
    TOPUP: "credit",
    PAYOUT: "credit",
    REFUND: "credit",
    CONTRIBUTION: "debit",
    DEBT_SETTLEMENT: "debit",
  };

  const formattedDate = new Date(tx.createdAt).toLocaleDateString("en-NG", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return {
    id: tx.id,
    title: titleMap[tx.type] ?? "Wallet transaction",
    subtitle: tx.note ? `${formattedDate} · ${tx.note}` : formattedDate,
    amount: tx.amountNgn,
    direction: directionMap[tx.type] ?? "credit",
    txHash: tx.txHash ?? "pending",
  };
}

export function SusuProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );
  const [walletMeta, setWalletMeta] = useState<LiveWalletMeta | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [hideBalances, setHideBalances] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3600);
  }, []);

  const refreshWallet = useCallback(async () => {
    try {
      const [meRes, walletRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/wallet", { cache: "no-store" }),
      ]);

      if (!meRes.ok || !walletRes.ok) {
        return;
      }

      const meData = await meRes.json();
      const walletData = await walletRes.json();
      const user = meData.user;
      const w = walletData.wallet;

      if (!user || !w) return;

      setWalletMeta({
        publicKey: w.publicKey,
        network: w.network,
        activated: w.activated,
        xlmBalance: w.xlmBalance,
        susuTokenStroops: w.susuTokenStroops ?? "0",
        demoNgnRate: w.demoNgnRate ?? 1500,
      });

      const curr = getClientSnapshot();
      const mappedTx: WalletTransaction[] = Array.isArray(w.recentTransactions)
        ? w.recentTransactions.map(mapBackendTransaction)
        : [];

      commitState({
        ...curr,
        user: {
          name: getFirstName(user.fullName),
          email: user.email ?? "",
          phone: user.phone ?? "",
          walletAddress: w.publicKey,
        },
        walletBalance: w.availableNgn ?? 0,
        pendingBalance: 0,
        totalActiveSavings: w.totalContributedNgn ?? 0,
        lockedFunds: [],
        transactions: mappedTx,
      });
    } catch (error) {
      console.warn("Failed to hydrate live wallet:", error);
    } finally {
      setIsHydrating(false);
    }
  }, []);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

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
      if (input.members < 3 || input.members > 10) {
        return { ok: false, message: "Circles must have between 3 and 10 members." };
      }
      if (!Number.isFinite(input.contribution) || input.contribution <= 0) {
        return { ok: false, message: "Contribution amount must be greater than zero." };
      }
      if (input.roundDurationSeconds < 60) {
        return { ok: false, message: "Round duration must be at least 60 seconds." };
      }
      const curr = getClientSnapshot();
      const circle = buildNewCircle(input);
      commitState({ ...curr, circles: [circle, ...curr.circles] });
      showToast(`Created "${circle.name}" · Code ${circle.inviteCode}`);
      return { ok: true, message: `Created "${circle.name}".`, circle };
    },
    [showToast]
  );

  const joinCircle = useCallback(
    (inviteCode: string): ActionResult => {
      const code = inviteCode.trim().toUpperCase();
      if (!code) return { ok: false, message: "Enter an invite code." };
      const curr = getClientSnapshot();
      const existing = curr.circles.find((c) => c.inviteCode === code);
      if (existing) {
        return {
          ok: false,
          message: "You are already a member of this circle.",
          circle: existing,
        };
      }
      const joined = buildJoinedCircle(code);
      commitState({ ...curr, circles: [joined, ...curr.circles] });
      showToast(`Joined ${joined.name}`);
      return { ok: true, message: `Joined ${joined.name}.`, circle: joined };
    },
    [showToast]
  );

  const addMoney = useCallback(
    async (amount: number): Promise<ActionResult> => {
      if (!Number.isFinite(amount) || amount < 500) {
        return { ok: false, message: "Enter at least ₦500." };
      }

      try {
        const res = await fetch("/api/wallet/topup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amountNgn: Math.round(amount) }),
        });

        const data = await res.json();

        if (!res.ok) {
          return {
            ok: false,
            message: data.error ?? "Unable to fund wallet right now.",
          };
        }

        const w = data.wallet;
        if (w) {
          setWalletMeta({
            publicKey: w.publicKey,
            network: w.network,
            activated: w.activated,
            xlmBalance: w.xlmBalance,
            susuTokenStroops: w.susuTokenStroops ?? "0",
            demoNgnRate: w.demoNgnRate ?? 1500,
          });

          const curr = getClientSnapshot();
          const mappedTx: WalletTransaction[] = Array.isArray(w.recentTransactions)
            ? w.recentTransactions.map(mapBackendTransaction)
            : curr.transactions;

          commitState({
            ...curr,
            walletBalance: w.availableNgn ?? curr.walletBalance + amount,
            transactions: mappedTx,
          });
        }

        const shortHash = data.transaction?.txHash
          ? `${data.transaction.txHash.slice(0, 8)}...`
          : "confirmed";
        showToast(
          `Funded ₦${amount.toLocaleString("en-NG")} on Stellar Testnet (${shortHash})`
        );
        return { ok: true, message: "Wallet funded." };
      } catch (error) {
        console.error("Top-up request failed:", error);
        return {
          ok: false,
          message: "Network error while funding wallet. Please try again.",
        };
      }
    },
    [showToast]
  );

  const withdrawMoney = useCallback(
    (amount: number): ActionResult => {
      if (!Number.isFinite(amount) || amount < 500) {
        return { ok: false, message: "Enter at least ₦500." };
      }
      const curr = getClientSnapshot();
      if (amount > curr.walletBalance) {
        return { ok: false, message: "Amount exceeds available balance." };
      }
      const txHash = generateMockTxHash();
      commitState({
        ...curr,
        walletBalance: curr.walletBalance - amount,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            title: "Wallet withdrawal",
            subtitle: "Just now · Bank payout",
            amount,
            direction: "debit",
            txHash,
          },
          ...curr.transactions,
        ],
      });
      showToast(`Withdrew ₦${amount.toLocaleString("en-NG")} (${txHash})`);
      return { ok: true, message: "Done." };
    },
    [showToast]
  );

  const resetDemo = useCallback(() => {
    resetStoredState();
    showToast("Demo reset to Riskiyat's defaults");
  }, [showToast]);

  const value = useMemo<SusuContextValue>(
    () => ({
      state,
      walletMeta,
      isHydrating,
      hideBalances,
      toast,
      toggleHideBalances,
      showToast,
      setUserProfile,
      refreshWallet,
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
      walletMeta,
      isHydrating,
      hideBalances,
      toast,
      toggleHideBalances,
      showToast,
      setUserProfile,
      refreshWallet,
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