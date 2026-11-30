"use client";

import { ExternalLink, ShieldCheck, X } from "lucide-react";

interface JoinContractModalProps {
  open: boolean;
  contractAddress: string;
  inviteCode: string;
  onClose: () => void;
}

export function JoinContractModal({
  open,
  contractAddress,
  inviteCode,
  onClose,
}: JoinContractModalProps) {
  if (!open) return null;

  const isStellarContract = contractAddress.startsWith("C");
  const explorerUrl = isStellarContract
    ? `https://stellar.expert/explorer/testnet/contract/${contractAddress}`
    : "https://stellar.expert/explorer/testnet";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-contract-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 text-[#0B1120] shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="join-contract-title" className="text-base font-bold">
            Smart-contract protection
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

        <div className="rounded-2xl bg-[#E0F2FE] p-3.5 flex items-start gap-2.5 text-xs">
          <ShieldCheck className="h-4 w-4 text-[#0B4DFF] shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[#0B1120]">
            SusuVault executes circle joins, round contributions, and automated
            rotating payouts through Soroban smart contracts on Stellar Testnet.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 divide-y divide-slate-100 px-3.5 text-xs">
          <div className="flex items-center justify-between py-2.5 gap-3">
            <span className="text-slate-500">Invite code</span>
            <span className="font-mono font-semibold">{inviteCode}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 gap-3">
            <span className="text-slate-500">Network</span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              Stellar Testnet
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5 gap-3">
            <span className="text-slate-500 shrink-0">Contract</span>
            <span className="font-mono text-[11px] font-semibold truncate">
              {contractAddress}
            </span>
          </div>
        </div>

        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0B1120] py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
        >
          View on Stellar Expert
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
