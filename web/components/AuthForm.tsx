"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthFields } from "./AuthFields";
import { AuthShowcasePanel } from "./AuthShowcasePanel";
import { BrandLogo } from "./BrandLogo";
import { useSusu } from "@/lib/susuvaultStore";

interface AuthFormProps {
  mode: "signup" | "login";
}

function getSafeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/dashboard";
  }
  if (
    raw === "/login" ||
    raw === "/signup" ||
    raw === "/welcome" ||
    raw.startsWith("/login?") ||
    raw.startsWith("/signup?")
  ) {
    return "/dashboard";
  }
  return raw;
}

function AuthFormInner({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, isHydrating, setUserProfile, refreshWallet, showToast } =
    useSusu();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("NG +234");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === "signup";
  const nextPath = getSafeNextPath(searchParams.get("next"));

  useEffect(() => {
    if (!isHydrating && (state.user.email || state.user.walletAddress)) {
      router.replace(nextPath);
    }
  }, [isHydrating, state.user.email, state.user.walletAddress, nextPath, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (isSignup) {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (!acceptedTerms) {
        setError("Please agree to the Terms of Service and Privacy Policy.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const dialCode = countryCode.split(" ")[1] ?? "+234";
      const formattedPhone = phone.trim() ? `${dialCode}${phone.trim()}` : "";
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
      const payload = isSignup
        ? {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: formattedPhone,
            password,
          }
        : {
            identifier: email.trim(),
            password,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        return;
      }

      const user = data.user;
      setUserProfile({
        name: user.fullName,
        email: user.email ?? "",
        phone: user.phone ?? "",
      });
      await refreshWallet();

      const firstName = user.fullName.split(/\s+/)[0];
      showToast(
        isSignup
          ? `Welcome to SusuVault, ${firstName}!`
          : `Welcome back, ${firstName}`
      );
      router.push(nextPath);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0B1120] text-white grid grid-cols-1 lg:grid-cols-2">
      <AuthShowcasePanel />

      <div className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[430px] rounded-3xl border border-white/[0.08] bg-[#111A2E]/90 p-6 sm:p-8 ring-1 ring-inset ring-white/[0.05] shadow-2xl space-y-6">
          <div className="lg:hidden">
            <BrandLogo variant="inline" theme="dark" href="/" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-white">
              {isSignup ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isSignup
                ? "Join SusuVault and start saving together with your community."
                : "Log in to track your savings circles and upcoming payouts."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AuthFields
              isSignup={isSignup}
              fullName={fullName}
              email={email}
              countryCode={countryCode}
              phone={phone}
              password={password}
              showPassword={showPassword}
              acceptedTerms={acceptedTerms}
              onChangeFullName={setFullName}
              onChangeEmail={setEmail}
              onChangeCountryCode={setCountryCode}
              onChangePhone={setPhone}
              onChangePassword={setPassword}
              onTogglePassword={() => setShowPassword((prev) => !prev)}
              onChangeTerms={setAcceptedTerms}
            />

            {error && <p className="text-xs font-medium text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="fintech-press w-full rounded-full bg-[#0B4DFF] py-3.5 text-[15px] font-semibold text-white ring-1 ring-inset ring-white/20 hover:bg-[#195BFF] disabled:opacity-60 shadow-lg shadow-[#0B4DFF]/25 mt-2"
            >
              {submitting
                ? isSignup
                  ? "Creating account..."
                  : "Logging in..."
                : isSignup
                  ? "Create account"
                  : "Log in"}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400">
            {isSignup ? "Already have an account? " : "Don't have an account? "}
            <Link
              href={isSignup ? "/login" : "/signup"}
              className="font-semibold text-[#38BDF8] hover:underline"
            >
              {isSignup ? "Log in" : "Create account"}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export function AuthForm({ mode }: AuthFormProps) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#0B1120]" />}>
      <AuthFormInner mode={mode} />
    </Suspense>
  );
}
