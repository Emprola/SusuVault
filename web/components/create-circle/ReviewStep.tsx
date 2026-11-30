"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  formatDisplayDate,
  formatNaira,
  frequencyLabel,
  payoutArrangementLabel,
} from "@/lib/format";
import type { CreateCircleFormState } from "./form-types";

interface ReviewStepProps {
  form: CreateCircleFormState;
  submitting?: boolean;
  onEdit: (sectionId?: string) => void;
  onConfirm: () => void;
}

export function ReviewStep({
  form,
  submitting = false,
  onEdit,
  onConfirm,
}: ReviewStepProps) {
  const contribution = Number(form.contribution.replace(/,/g, "")) || 0;
  const totalPool = contribution * form.members;
  const depositAmount = Number(form.securityDepositAmount) || 0;

  return (
    <div className="space-y-5">
      <header className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={() => onEdit()}
          disabled={submitting}
          aria-label="Back to setup form"
          className="mt-0.5 rounded-full p-1 text-white hover:bg-slate-800 transition-colors disabled:opacity-40"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Review circle details
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Check that everything is correct before creating your circle
          </p>
        </div>
      </header>

      <section className="rounded-2xl bg-white text-[#0B1120] p-4 space-y-3 shadow-sm">
        <div>
          <p className="text-[11px] text-slate-500">Circle name</p>
          <p className="text-sm font-bold mt-0.5">{form.name.trim()}</p>
        </div>
        <div className="border-t border-slate-100 pt-3">
          <p className="text-[11px] text-slate-500">Total pool per round</p>
          <p className="text-xl font-extrabold mt-0.5">
            {formatNaira(totalPool, false)}
          </p>
        </div>
      </section>

      <section className="rounded-2xl bg-white text-[#0B1120] p-4 space-y-4 shadow-sm text-xs">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Circle details</h2>
            <button
              type="button"
              onClick={() => onEdit("section-basic")}
              disabled={submitting}
              className="inline-flex items-center gap-0.5 font-semibold text-[#0B4DFF] hover:underline disabled:opacity-40"
            >
              Edit
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Group size</span>
            <span className="font-semibold">{form.members} members</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Visibility</span>
            <span className="font-semibold">Invite only</span>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Contribution rules</h2>
            <button
              type="button"
              onClick={() => onEdit("section-contribution")}
              disabled={submitting}
              className="font-semibold text-[#0B4DFF] hover:underline disabled:opacity-40"
            >
              Edit
            </button>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Contribution per member</span>
            <span className="font-semibold">
              {formatNaira(contribution, false)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Frequency</span>
            <span className="font-semibold">
              {frequencyLabel(form.frequency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Joining deadline</span>
            <span className="font-semibold">
              {formatDisplayDate(form.joinDeadline)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">First contribution</span>
            <span className="font-semibold">
              {formatDisplayDate(form.firstContributionDate)}
            </span>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">Payout and security</h2>
              <p className="text-[10px] text-slate-400">
                Enforced by Buildathon v1 smart contract
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEdit("section-security")}
              disabled={submitting}
              className="font-semibold text-[#0B4DFF] hover:underline disabled:opacity-40"
            >
              Edit
            </button>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Payout order</span>
            <span className="font-semibold text-right">
              {payoutArrangementLabel(form.payoutOrder)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Security deposit</span>
            <span className="font-semibold">
              {form.securityDepositEnabled
                ? `Enabled · ${formatNaira(depositAmount, false)}`
                : "Not required (v1)"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Early payout holdback</span>
            <span className="font-semibold">
              {form.holdbackEnabled && form.holdbackPercent > 0
                ? `Enabled · ${form.holdbackPercent}%`
                : "0% (Not required in v1)"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Late payment policy</span>
            <span className="font-semibold">
              Grace period: {form.latePolicyDuration}
            </span>
          </div>
        </div>
      </section>

      <button
        type="button"
        onClick={onConfirm}
        disabled={submitting}
        className="w-full rounded-full bg-[#0B4DFF] py-3.5 text-[15px] font-semibold text-white hover:bg-[#0940D6] transition-colors shadow-lg shadow-[#0B4DFF]/25 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? "Creating circle on Stellar..." : "Create circle"}
      </button>
    </div>
  );
}