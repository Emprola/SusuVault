"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFields } from "./AuthFields";
import { BrandLogo } from "./BrandLogo";
import { useSusu } from "@/lib/susuvaultStore";

interface AuthFormProps {
  mode: "signup" | "login";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { setUserProfile, demoAsRiskiyat, showToast } = useSusu();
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

      const firstName = user.fullName.split(/\s+/)[0];
      showToast(
        isSignup ? `Welcome to SusuVault, ${firstName}!` : `Welcome back, ${firstName}`
      );
      router.push("/dashboard");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center px-6 py-8">
      <div className="w-full max-w-[400px] md:max-w-[430px] space-y-6">
        <BrandLogo variant="inline" href="/" />

        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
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

          {error && (
            <p className="text-xs font-medium text-rose-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#0B4DFF] py-3.5 text-[15px] font-semibold text-white hover:bg-[#0940D6] disabled:opacity-60 transition-colors shadow-lg shadow-[#0B4DFF]/25 mt-2"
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

        <div className="space-y-3 text-center text-xs text-slate-300">
          <p>
            {isSignup ? "Already have an account? " : "Don't have an account? "}
            <Link
              href={isSignup ? "/login" : "/signup"}
              className="font-semibold text-[#38BDF8] hover:underline"
            >
              {isSignup ? "Log in" : "Create account"}
            </Link>
          </p>

          <button
            type="button"
            onClick={() => {
              demoAsRiskiyat();
              router.push("/dashboard");
            }}
            className="text-slate-400 hover:text-[#38BDF8] transition-colors"
          >
            Skip to demo as Riskiyat →
          </button>
        </div>
      </div>
    </main>
  );
}