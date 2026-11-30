"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111A2E] p-7 text-center shadow-2xl space-y-6">
        <div className="flex justify-center">
          <BrandLogo variant="inline" href="/" />
        </div>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold tracking-tight text-white">
            Something went wrong
          </h1>
          <p className="text-xs leading-relaxed text-slate-300">
            {error.message ||
              "We hit an unexpected issue while loading this screen. Your savings and smart-contract balances remain safe."}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0B4DFF] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex flex-1 items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
