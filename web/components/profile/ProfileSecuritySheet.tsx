"use client";

import { Copy, ExternalLink, ShieldCheck } from "lucide-react";
import type { LiveWalletMeta } from "@/lib/susuvaultStore";

interface ProfileSecuritySheetProps {
  mode: "contract" | "security";
  publicKey: string;
  walletMeta: LiveWalletMeta | null;
  onCopyAddress: (addr: string) => void;
}

export function ProfileSecuritySheet({
  mode,
  publicKey,
  walletMeta,
  onCopyAddress,
}: ProfileSecuritySheetProps) {
  const hasStellarKey = publicKey.startsWith("G");
  const expertUrl = hasStellarKey
    ? `https://stellar.expert/explorer/testnet/account/${publicKey}`
    : "https://stellar.expert/explorer/testnet";

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-2xl bg-[#E0F2FE] p-3.5 flex items-start gap-2.5">
        <ShieldCheck className="h-4 w-4 text-[#0B4DFF] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {mode === "security"
            ? "Your custodial Stellar signing key is encrypted at rest on SusuVault servers and only signs authorised circle actions."
            : "All circle joins, contributions, and rotating payouts are verifiable on Stellar Testnet."}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-100 p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Stellar public key</span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
            {walletMeta?.activated ? "Testnet Active" : "Stellar Testnet"}
          </span>
        </div>
        <p className="font-mono text-[11px] font-semibold break-all text-[#0B1120] bg-slate-50 rounded-xl p-2.5">
          {publicKey}
        </p>
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            disabled={!hasStellarKey}
            onClick={() => onCopyAddress(publicKey)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0B4DFF] py-2 text-xs font-semibold text-white hover:bg-[#0940D6] disabled:opacity-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy address
          </button>
          <a
            href={expertUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200 py-2 text-xs font-semibold text-[#0B1120] hover:bg-slate-50"
          >
            Stellar Expert
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
