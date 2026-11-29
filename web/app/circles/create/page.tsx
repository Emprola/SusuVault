"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { BasicInfoCard } from "@/components/create-circle/BasicInfoCard";
import { ContributionRulesCard } from "@/components/create-circle/ContributionRulesCard";
import {
  DEFAULT_CREATE_FORM,
  getRoundDurationSeconds,
  validateCreateForm,
  type CreateCircleFormState,
} from "@/components/create-circle/form-types";
import { PayoutSecurityCard } from "@/components/create-circle/PayoutSecurityCard";
import { ReviewStep } from "@/components/create-circle/ReviewStep";
import { SuccessModal } from "@/components/create-circle/SuccessModal";
import { useSusu } from "@/lib/susuvaultStore";
import type { SavingsCircle } from "@/lib/types";

export default function CreateCirclePage() {
  const { createCircle, toast } = useSusu();
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState<CreateCircleFormState>(DEFAULT_CREATE_FORM);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [createdCircle, setCreatedCircle] = useState<SavingsCircle | null>(null);

  function updateForm(patch: Partial<CreateCircleFormState>) {
    setForm((prev) => ({ ...prev, ...patch }));
    if (error) setError(null);
  }

  function handleReview(e: React.FormEvent) {
    e.preventDefault();
    const validationError = validateCreateForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleEditSection(sectionId?: string) {
    if (creating) return;
    setStep(1);
    if (!sectionId) return;
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }

  async function handleCreate() {
    if (creating) return;
    setCreating(true);
    setError(null);

    try {
      const res = await createCircle({
        name: form.name.trim(),
        description: form.description.trim(),
        members: form.members,
        contribution: Number(form.contribution.replace(/,/g, "")),
        frequency: form.frequency,
        roundDurationSeconds: getRoundDurationSeconds(form),
        joinDeadline: form.joinDeadline,
        firstContributionDate: form.firstContributionDate,
        payoutOrder: form.payoutOrder,
        securityDepositEnabled: form.securityDepositEnabled,
        securityDepositAmount: Number(form.securityDepositAmount) || 0,
        holdbackEnabled: form.holdbackEnabled,
        holdbackPercent: form.holdbackPercent,
        latePolicy: `Grace period: ${form.latePolicyDuration}`,
      });

      if (!res.ok || !res.circle) {
        setError(res.message);
        setStep(1);
        return;
      }
      setCreatedCircle(res.circle);
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0B1120] text-white">
      <div className="w-full max-w-[430px] md:max-w-2xl mx-auto px-4 md:px-8 py-6 pb-14">
        {step === 1 ? (
          <form onSubmit={handleReview} className="space-y-4">
            <header className="flex items-start gap-2.5 pb-1">
              <Link
                href="/circles"
                aria-label="Back to circles"
                className="mt-0.5 rounded-full p-1 text-white hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                  Create Circle
                </h1>
                <p className="text-xs text-slate-300 mt-0.5">
                  Set up your circle
                </p>
              </div>
            </header>

            <BasicInfoCard form={form} onChange={updateForm} />
            <ContributionRulesCard form={form} onChange={updateForm} />
            <PayoutSecurityCard form={form} onChange={updateForm} />

            <section className="rounded-2xl bg-[#38BDF8] text-[#0B1120] p-4 flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0B4DFF]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="space-y-0.5">
                <p className="text-xs font-bold">Transparent by design</p>
                <p className="text-[11px] text-[#0B1120]/85 leading-relaxed">
                  All members will review and agree to the circle&apos;s rules
                  before activation. Once active, the agreed rules are enforced
                  by the smart contract.
                </p>
              </div>
            </section>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs font-medium text-rose-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#0B4DFF] py-3.5 text-[15px] font-semibold text-white hover:bg-[#0940D6] transition-colors shadow-lg shadow-[#0B4DFF]/25"
            >
              Review
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {creating && (
              <div
                role="status"
                className="rounded-2xl border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-4 py-3 text-xs font-semibold text-[#38BDF8] text-center"
              >
                Creating circle &amp; assigning slot #1 on Stellar Testnet...
              </div>
            )}
            <ReviewStep
              form={form}
              submitting={creating}
              onEdit={handleEditSection}
              onConfirm={handleCreate}
            />
          </div>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-white text-[#0B1120] px-5 py-2.5 text-xs font-semibold shadow-xl border border-[#38BDF8]/40"
        >
          {toast}
        </div>
      )}

      <SuccessModal circle={createdCircle} />
    </main>
  );
}