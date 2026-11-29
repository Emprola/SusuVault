"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCw, Shield, Users } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useSusu } from "@/lib/susuvaultStore";

const FEATURES = [
  {
    icon: Users,
    title: "Save with your people",
    description: "Create or join a trusted saving circle",
  },
  {
    icon: Shield,
    title: "Transparent by design",
    description: "Smart contracts enforce agreed saving rules",
  },
  {
    icon: RefreshCw,
    title: "Take turns receiving payouts",
    description: "Follow an agreed payout schedule",
  },
] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const { demoAsRiskiyat } = useSusu();

  function handleDemo() {
    demoAsRiskiyat();
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-[400px] md:max-w-[430px] flex flex-col items-center space-y-8">
        <div className="pt-2">
          <BrandLogo variant="hero" />
        </div>

        <h1 className="text-[22px] font-bold tracking-tight text-center text-white">
          Save together, Grow together
        </h1>

        <ul className="w-full space-y-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B1120] shadow-sm">
                <Icon className="h-5 w-5" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white leading-snug">
                  {title}
                </p>
                <p className="text-xs text-slate-300 leading-snug mt-0.5">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="w-full space-y-3.5 pt-2">
          <Link
            href="/signup"
            className="block w-full rounded-full bg-[#0B4DFF] py-3.5 text-center text-[15px] font-semibold text-white hover:bg-[#0940D6] transition-colors shadow-lg shadow-[#0B4DFF]/25"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="block w-full rounded-full bg-white py-3.5 text-center text-[15px] font-semibold text-[#0B1120] hover:bg-slate-100 transition-colors"
          >
            I already have an account
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1 text-xs text-slate-400">
          <button
            type="button"
            onClick={handleDemo}
            className="text-[#38BDF8] hover:underline font-medium"
          >
            Demo as Riskiyat
          </button>
          <span className="text-slate-600" aria-hidden="true">
            •
          </span>
          <Link
            href="/contract-check"
            className="hover:text-white transition-colors"
          >
            Testnet Contract Check
          </Link>
        </div>
      </div>
    </main>
  );
}
