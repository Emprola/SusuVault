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
      {/* Full-width Deep Ink Navy closing CTA banner */}
      <section className="relative overflow-hidden bg-[#0B1120] py-20 text-white lg:py-28">
        {/* Subtle dark grid + glow matching Figma */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(56,189,248,0.16),rgba(11,77,255,0.1)_38%,transparent_68%)]"
        />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
            {/* Left column: Copy + CTAs */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
                <span
                  aria-hidden="true"
                  className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#38BDF8]/25"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                </span>
                START WITH YOUR PEOPLE
              </div>

              <h2 className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl lg:text-5xl">
                Your people. Your savings.
                <br />
                <span className="text-[#38BDF8]">Your turn.</span>
              </h2>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-300 sm:text-lg">
                Bring your savings circle together and experience a more
                transparent way to save.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:items-center">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-3.5 text-sm font-semibold text-[#0B1120] shadow-lg shadow-black/20 transition-colors hover:bg-slate-100 sm:px-6 sm:text-[15px]"
                >
                  <span>Create your circle</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/10 sm:px-6 sm:text-[15px]"
                >
                  Get started
                </Link>
              </div>
            </div>

            {/* Right column: Glowing circular orbital SV emblem */}
            <div className="flex items-center justify-center lg:col-span-5">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <div
                  aria-hidden="true"
                  className="absolute inset-4 rounded-full bg-[#0B4DFF]/20 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-white/10"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-8 rounded-full border border-dashed border-[#38BDF8]/25"
                />

                {/* Centre tilted glowing rounded-square emblem */}
                <div className="relative z-10 flex h-28 w-28 -rotate-6 flex-col items-center justify-center rounded-3xl border border-[#38BDF8]/30 bg-[#0E182E]/95 shadow-2xl shadow-black/50 sm:h-32 sm:w-32">
                  <span className="text-3xl font-extrabold tracking-tight text-[#38BDF8]">
                    SV
                  </span>
                  <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    SAVE TOGETHER
                  </span>
                </div>

                {/* Floating orbital micro-badges matching Figma */}
                <span
                  aria-hidden="true"
                  className="absolute left-9 top-9 flex h-9 w-9 items-center justify-center rounded-xl border border-[#38BDF8]/25 bg-[#111E36] text-xs font-bold text-[#38BDF8] shadow-lg"
                >
                  N
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-6 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl border border-emerald-400/25 bg-[#112433] text-emerald-400 shadow-lg"
                >
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-8 left-16 flex h-9 w-9 items-center justify-center rounded-xl border border-[#38BDF8]/25 bg-[#111E36] text-[#38BDF8] shadow-lg"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Crisp white footer */}
      <footer className="border-t border-slate-200/80 bg-white text-[#0B1120]">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 py-14 md:grid-cols-12 lg:py-16">
            <div className="md:col-span-5">
              <BrandLogo variant="inline" theme="light" href="/" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
                Modernising group savings with clearer rules, shared
                accountability and a better way to save together.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              {FOOTER_COLUMNS.map((col) => (
                <div key={col.heading}>
                  <h3 className="text-xs font-bold text-[#0B1120]">
                    {col.heading}
                  </h3>
                  <ul className="mt-3.5 space-y-2.5">
                    {col.links.map((item) => (
                      <li key={item.label}>
                        {item.href.startsWith("/") ? (
                          <Link
                            href={item.href}
                            className="text-sm text-slate-500 transition-colors hover:text-[#0B4DFF]"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <a
                            href={item.href}
                            className="text-sm text-slate-500 transition-colors hover:text-[#0B4DFF]"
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

          <div className="flex flex-col items-start justify-between gap-2 border-t border-slate-100 py-6 text-xs text-slate-400 sm:flex-row sm:items-center">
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
