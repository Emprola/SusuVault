"use client";

import { PayoutOrderSelect } from "./PayoutOrderSelect";
import type { CreateCircleFormState } from "./form-types";

interface PayoutSecurityCardProps {
  form: CreateCircleFormState;
  onChange: (patch: Partial<CreateCircleFormState>) => void;
}

export function PayoutSecurityCard({
  form,
  onChange,
}: PayoutSecurityCardProps) {
  return (
    <section
      id="section-security"
      className="rounded-2xl bg-[#BAE6FD] text-[#0B1120] p-4 space-y-4"
    >
      <h2 className="text-[15px] font-bold">Payout and security rules</h2>

      <PayoutOrderSelect
        value={form.payoutOrder}
        onChange={(payoutOrder) => onChange({ payoutOrder })}
      />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Security deposit</span>
          <button
            type="button"
            role="switch"
            aria-checked={form.securityDepositEnabled}
            aria-label="Toggle security deposit"
            onClick={() =>
              onChange({
                securityDepositEnabled: !form.securityDepositEnabled,
              })
            }
            className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${
              form.securityDepositEnabled ? "bg-[#38BDF8]" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                form.securityDepositEnabled ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
        <div
          className={`flex items-center rounded-xl px-3.5 py-2.5 ${
            form.securityDepositEnabled
              ? "bg-white text-[#0B1120]"
              : "bg-slate-200/80 text-slate-500"
          }`}
        >
          <span className="text-xs font-bold mr-1">₦</span>
          <input
            type="number"
            min={0}
            step={1000}
            disabled={!form.securityDepositEnabled}
            value={form.securityDepositAmount}
            onChange={(e) =>
              onChange({ securityDepositAmount: e.target.value })
            }
            className="w-full bg-transparent text-xs font-semibold focus:outline-none disabled:cursor-not-allowed"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Early payout holdback (%)</span>
          <button
            type="button"
            role="switch"
            aria-checked={form.holdbackEnabled}
            aria-label="Toggle early payout holdback"
            onClick={() => onChange({ holdbackEnabled: !form.holdbackEnabled })}
            className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${
              form.holdbackEnabled ? "bg-[#38BDF8]" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                form.holdbackEnabled ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
        <select
          aria-label="Early payout holdback percentage"
          disabled={!form.holdbackEnabled}
          value={form.holdbackPercent}
          onChange={(e) =>
            onChange({ holdbackPercent: Number(e.target.value) })
          }
          className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B1120] disabled:bg-slate-200/80 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0B4DFF]"
        >
          <option value={10}>10 percent</option>
          <option value={20}>20 percent</option>
          <option value={30}>30 percent</option>
        </select>
        <p className="text-[10px] text-[#0B1120]/70">
          Buildathon v1 Soroban contract defaults holdback to 0% so recipients
          receive the full pot.
        </p>
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-medium">
          Late contribution policy
        </span>
        <div className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs">
          <span className="font-medium text-slate-600">Grace period</span>
          <select
            aria-label="Grace period duration"
            value={form.latePolicyDuration}
            onChange={(e) => onChange({ latePolicyDuration: e.target.value })}
            className="flex-1 bg-transparent font-bold text-[#0B1120] focus:outline-none"
          >
            <option value="3 days">3 days</option>
            <option value="1 week">1 week</option>
            <option value="2 weeks">2 weeks</option>
          </select>
        </div>
      </div>
    </section>
  );
}
