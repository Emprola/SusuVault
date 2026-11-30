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
import { getFirstName } from "./format";
import {
  commitState,
  getClientSnapshot,
  getServerSnapshot,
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

export interface WithdrawInput {
  amountNgn: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

interface BackendTransaction {
  id: string;
  type:
    | "TOPUP"
    | "CONTRIBUTION"
    | "PAYOUT"
    | "WITHDRAWAL"
    | "REFUND"
    | "DEBT_SETTLEMENT";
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
  contributeToCircle: (circleId: string) => Promise<ActionResult>;
  createCircle: (input: CreateCircleInput) => Promise<ActionResult>;
  joinCircle: (inviteCode: string) => Promise<ActionResult>;
  addMoney: (amount: number) => Promise<ActionResult>;
  withdrawMoney: (input: WithdrawInput) => Promise<ActionResult>;
}

const SusuContext = createContext<SusuContextValue | null>(null);

function mapBackendTransaction(tx: BackendTransaction): WalletTransaction {
  const titleMap: Record<BackendTransaction["type"], string> = {
    TOPUP: "Wallet funding",
    CONTRIBUTION: "Circle contribution",
    PAYOUT: "Circle payout",
    WITHDRAWAL: "Bank withdrawal",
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
    WITHDRAWAL: "debit",
    DEBT_SETTLEMENT: "debit",
  };

  const formattedDate = new Date(tx.createdAt).toLocaleDateString("en-NG", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const fullTimestamp = new Date(tx.createdAt).toLocaleString("en-NG", {
    month: "short",
    day: "numeric",
    year: "numeric",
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
    type: tx.type,
    status: tx.status,
    note: tx.note,
    timestamp: fullTimestamp,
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
      const [meRes, walletRes, circlesRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/wallet", { cache: "no-store" }),
        fetch("/api/circles", { cache: "no-store" }),
      ]);

      if (!meRes.ok || !walletRes.ok) {
        return;
      }

      const meData = await meRes.json();
      const walletData = await walletRes.json();
      const circlesData = circlesRes.ok
        ? await circlesRes.json()
        : { circles: [] };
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
        circles: Array.isArray(circlesData.circles) ? circlesData.circles : [],
        transactions: mappedTx,
      });
    } catch (error) {
      console.warn("Failed to hydrate live state:", error);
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

  const contributeToCircle = useCallback(
    async (circleId: string): Promise<ActionResult> => {
      if (!circleId) {
        return { ok: false, message: "Circle not found." };
      }

      try {
        const res = await fetch(`/api/circles/${circleId}/contribute`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        const data = await res.json();

        if (!res.ok || !data.circle) {
          const message =
            data.error ?? "Unable to complete round contribution.";
          showToast(message);
          return { ok: false, message };
        }

        const curr = getClientSnapshot();
        const updatedCircles = curr.circles.map((c) =>
          c.id === data.circle.id ? data.circle : c
        );
        commitState({
          ...curr,
          circles: updatedCircles,
        });

        await refreshWallet();

        const shortHash = data.txHash
          ? `${data.txHash.slice(0, 8)}...`
          : "confirmed";

        const successMessage = data.roundCompletedAndPaidOut
          ? data.payoutRecipientName
            ? `Contribution confirmed (${shortHash}) · Round complete! Pot paid to ${data.payoutRecipientName}.`
            : `Contribution confirmed (${shortHash}) · Round complete and pot paid out!`
          : `Contribution confirmed on Stellar Testnet (${shortHash})`;

        showToast(successMessage);
        return {
          ok: true,
          message: successMessage,
          circle: data.circle,
        };
      } catch (error) {
        console.error("Contribution request failed:", error);
        const message =
          "Network error while submitting contribution. Please try again.";
        showToast(message);
        return { ok: false, message };
      }
    },
    [refreshWallet, showToast]
  );

  const createCircle = useCallback(
    async (input: CreateCircleInput): Promise<ActionResult> => {
      if (!input.name.trim()) {
        return { ok: false, message: "Enter a circle name." };
      }
      if (input.members < 3 || input.members > 10) {
        return {
          ok: false,
          message: "Circles must have between 3 and 10 members.",
        };
      }
      if (!Number.isFinite(input.contribution) || input.contribution <= 0) {
        return {
          ok: false,
          message: "Contribution amount must be greater than zero.",
        };
      }
      if (input.roundDurationSeconds < 60) {
        return {
          ok: false,
          message: "Round duration must be at least 60 seconds.",
        };
      }

      try {
        const res = await fetch("/api/circles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        const data = await res.json();

        if (!res.ok || !data.circle) {
          return {
            ok: false,
            message: data.error ?? "Unable to create circle.",
          };
        }

        const curr = getClientSnapshot();
        commitState({
          ...curr,
          circles: [data.circle, ...curr.circles],
        });
        showToast(
          `Created "${data.circle.name}" · Code ${data.circle.inviteCode}`
        );
        return {
          ok: true,
          message: `Created "${data.circle.name}".`,
          circle: data.circle,
        };
      } catch (error) {
        console.error("Create circle request failed:", error);
        return {
          ok: false,
          message: "Network error while creating circle. Please try again.",
        };
      }
    },
    [showToast]
  );

  const joinCircle = useCallback(
    async (inviteCode: string): Promise<ActionResult> => {
      const code = inviteCode.trim().toUpperCase();
      if (!code) {
        return { ok: false, message: "Enter an invite code." };
      }

      try {
        const res = await fetch("/api/circles/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ inviteCode: code }),
        });
        const data = await res.json();

        if (!res.ok) {
          return {
            ok: false,
            message: data.error ?? "Unable to join circle.",
            circle: data.circle,
          };
        }

        const curr = getClientSnapshot();
        const remainingCircles = curr.circles.filter(
          (c) => c.id !== data.circle.id
        );
        commitState({
          ...curr,
          circles: [data.circle, ...remainingCircles],
        });
        showToast(`Joined ${data.circle.name}`);
        return {
          ok: true,
          message: `Joined ${data.circle.name}.`,
          circle: data.circle,
        };
      } catch (error) {
        console.error("Join circle request failed:", error);
        return {
          ok: false,
          message: "Network error while joining circle. Please try again.",
        };
      }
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
          const mappedTx: WalletTransaction[] = Array.isArray(
            w.recentTransactions
          )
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
    async (input: WithdrawInput): Promise<ActionResult> => {
      if (!Number.isFinite(input.amountNgn) || input.amountNgn < 500) {
        return { ok: false, message: "Minimum withdrawal is ₦500." };
      }
      if (!input.bankName.trim()) {
        return { ok: false, message: "Select your bank." };
      }
      if (!/^\d{10}$/.test(input.accountNumber.trim())) {
        return {
          ok: false,
          message: "Enter a valid 10-digit account number.",
        };
      }
      if (!input.accountName.trim()) {
        return { ok: false, message: "Enter the account holder name." };
      }

      try {
        const res = await fetch("/api/wallet/withdraw", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amountNgn: Math.round(input.amountNgn),
            bankName: input.bankName.trim(),
            accountNumber: input.accountNumber.trim(),
            accountName: input.accountName.trim(),
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          return {
            ok: false,
            message: data.error ?? "Unable to complete bank withdrawal.",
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
          const mappedTx: WalletTransaction[] = Array.isArray(
            w.recentTransactions
          )
            ? w.recentTransactions.map(mapBackendTransaction)
            : curr.transactions;

          commitState({
            ...curr,
            walletBalance:
              w.availableNgn ?? Math.max(0, curr.walletBalance - input.amountNgn),
            transactions: mappedTx,
          });
        }

        const txHash = data.transaction?.txHash ?? "confirmed";
        const shortHash =
          txHash !== "confirmed" ? `${txHash.slice(0, 8)}...` : "confirmed";
        const formattedTimestamp = new Date(
          data.transaction?.createdAt ?? Date.now()
        ).toLocaleString("en-NG", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        showToast(
          `Sent ₦${input.amountNgn.toLocaleString("en-NG")} to ${input.bankName} (${shortHash})`
        );

        return {
          ok: true,
          message: "Bank withdrawal completed.",
          receipt: {
            id: data.transaction?.id ?? crypto.randomUUID(),
            amountNgn: Math.round(input.amountNgn),
            bankName: input.bankName.trim(),
            accountNumber: input.accountNumber.trim(),
            accountName: input.accountName.trim(),
            txHash,
            reference: `NIP-${Date.now().toString().slice(-10)}`,
            timestamp: formattedTimestamp,
          },
        };
      } catch (error) {
        console.error("Withdrawal request failed:", error);
        return {
          ok: false,
          message: "Network error while processing withdrawal. Please try again.",
        };
      }
    },
    [showToast]
  );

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
      contributeToCircle,
      createCircle,
      joinCircle,
      addMoney,
      withdrawMoney,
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
      contributeToCircle,
      createCircle,
      joinCircle,
      addMoney,
      withdrawMoney,
    ]
  );

  return <SusuContext.Provider value={value}>{children}</SusuContext.Provider>;
}

export function useSusu(): SusuContextValue {
  const ctx = useContext(SusuContext);
  if (!ctx) throw new Error("useSusu must be used inside SusuProvider");
  return ctx;
}