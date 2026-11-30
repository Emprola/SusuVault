import Link from "next/link";
import { Compass } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111A2E] p-7 text-center shadow-2xl space-y-6">
        <div className="flex justify-center">
          <BrandLogo variant="inline" href="/" />
        </div>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#38BDF8]/15 text-[#38BDF8]">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#38BDF8]">
            404 · Page not found
          </p>
          <h1 className="text-xl font-bold tracking-tight text-white">
            We couldn&apos;t find that page
          </h1>
          <p className="text-xs leading-relaxed text-slate-300">
            The circle invite link or page you requested may have moved or no
            longer exists.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex flex-1 items-center justify-center rounded-full bg-[#0B4DFF] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0940D6] transition-colors"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex flex-1 items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
