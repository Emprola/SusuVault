import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Smart-contract enforced rules",
    body: "Contribution schedules and payout turns are locked transparently before round one begins.",
  },
  {
    icon: CheckCircle2,
    title: "Verifiable payout tracking",
    body: "Every member sees live round status, paid contributions, and automatic settlement.",
  },
  {
    icon: Lock,
    title: "Protected custodial Stellar wallet",
    body: "Provisioned automatically on signup with NGN ledger tracking and instant withdrawals.",
  },
] as const;

export function AuthShowcasePanel() {
  return (
    <aside className="relative hidden lg:flex lg:flex-col lg:justify-between overflow-hidden bg-[#070D1A] border-r border-white/[0.07] p-12 text-white">
      <div aria-hidden="true" className="bg-vault-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_20%_25%,rgba(11,77,255,0.22),rgba(56,189,248,0.06)_50%,transparent_75%)]"
      />

      <div className="relative">
        <BrandLogo variant="inline" theme="dark" href="/" />
      </div>

      <div className="relative max-w-md space-y-8">
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">
            SUSUVAULT LEDGER
          </p>
          <h2 className="text-3xl xl:text-4xl font-extrabold leading-[1.1] tracking-[-0.03em] text-white">
            Save together with transparent smart-contract rules.
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Modern Ajo and Susu circles designed for trusted communities—zero
            manual treasurer risk, complete visibility across every round.
          </p>
        </div>

        <ul className="space-y-4">
          {TRUST_POINTS.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="flex items-start gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B4DFF]/20 text-[#38BDF8]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-white">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative font-mono text-[11px] text-slate-500">
        SusuVault · Built on Stellar Testnet
      </p>
    </aside>
  );
}
