import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Security", href: "#protection" },
      { label: "Get started", href: "/signup" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About us", href: "#preview" },
      { label: "Contact", href: "mailto:hello@susuvault.com" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy policy", href: "#protection" },
      { label: "Terms of service", href: "#protection" },
    ],
  },
] as const;

export function LandingFooter() {
  return (
    <div>
      {/* Full-bleed Deep Ink Navy closing CTA banner */}
      <section className="relative overflow-hidden bg-[#070D1A] py-20 text-white lg:py-28">
        <div aria-hidden="true" className="bg-vault-grid pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(11,77,255,0.2),rgba(56,189,248,0.08)_40%,transparent_70%)]"
        />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#38BDF8]">
                <span aria-hidden="true" className="h-px w-5 bg-[#38BDF8]" />
                START WITH YOUR PEOPLE
              </div>

              <h2 className="mt-5 text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl">
                Your people. Your savings.
                <br />
                <span className="text-[#38BDF8]">Your turn.</span>
              </h2>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-lg">
                Bring your savings circle together and experience a more
                transparent way to save.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:items-center">
                <Link
                  href="/signup"
                  className="fintech-press inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-3.5 text-sm font-semibold text-[#0B1120] shadow-lg shadow-black/25 hover:bg-slate-100 sm:px-6 sm:text-[15px]"
                >
                  <span>Create your circle</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  href="/login"
                  className="fintech-press inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-sm font-semibold text-white hover:border-white/30 hover:bg-white/[0.09] sm:px-6 sm:text-[15px]"
                >
                  Get started
                </Link>
              </div>
            </div>

            {/* Refined concentric orbital SV vault emblem */}
            <div className="flex items-center justify-center lg:col-span-5">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <div
                  aria-hidden="true"
                  className="absolute inset-6 rounded-full bg-[#0B4DFF]/20 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-white/[0.08]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-8 rounded-full border border-dashed border-[#38BDF8]/25"
                />

                <div className="relative z-10 flex h-28 w-28 -rotate-6 flex-col items-center justify-center rounded-3xl border border-[#38BDF8]/30 bg-[#0E182E] ring-1 ring-inset ring-white/10 shadow-2xl shadow-black/50 sm:h-32 sm:w-32">
                  <span className="font-display text-3xl font-extrabold tracking-tight text-[#38BDF8]">
                    SV
                  </span>
                  <span className="mt-1 font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    SAVE TOGETHER
                  </span>
                </div>

                <span
                  aria-hidden="true"
                  className="absolute left-9 top-9 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#101A2F] font-mono text-xs font-bold text-[#38BDF8] shadow-lg"
                >
                  N
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-6 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl border border-emerald-400/25 bg-[#102431] text-emerald-400 shadow-lg"
                >
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-8 left-16 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#101A2F] text-[#38BDF8] shadow-lg"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural navy footer */}
      <footer className="border-t border-[#38BDF8]/10 bg-[#080E1C] text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 py-14 md:grid-cols-12 lg:py-16">
            <div className="md:col-span-5">
              <BrandLogo variant="inline" theme="dark" href="/" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
                Modernising group savings with clearer rules, shared
                accountability and a better way to save together.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              {FOOTER_COLUMNS.map((col) => (
                <div key={col.heading}>
                  <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-200">
                    {col.heading}
                  </h3>
                  <ul className="mt-3.5 space-y-2.5">
                    {col.links.map((item) => (
                      <li key={item.label}>
                        {item.href.startsWith("/") ? (
                          <Link
                            href={item.href}
                            className="text-sm text-slate-400 transition-colors hover:text-[#38BDF8]"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <a
                            href={item.href}
                            className="text-sm text-slate-400 transition-colors hover:text-[#38BDF8]"
                          >
                            {item.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 border-t border-white/[0.08] py-6 text-xs text-slate-400 tabular-nums sm:flex-row sm:items-center">
            <p>© 2026 SusuVault. All rights reserved.</p>
            <p className="font-medium text-slate-500">
              Save Together. Grow Together.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
