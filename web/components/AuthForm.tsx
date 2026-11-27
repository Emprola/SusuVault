"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFields } from "./AuthFields";
import { BrandLogo } from "./BrandLogo";
import { useSusu } from "@/lib/mock-store";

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

  const isSignup = mode === "signup";

  function handleSubmit(e: React.FormEvent) {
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
      setUserProfile({
        name: fullName.trim(),
        email: email.trim() || "member@susuvault.app",
        phone: `${countryCode.split(" ")[1]} ${phone.trim() || "801 234 5678"}`,
      });
      showToast(`Welcome to SusuVault, ${fullName.trim().split(/\s+/)[0]}!`);
      router.push("/dashboard");
      return;
    }

    const derived = email.includes("@")
      ? email.split("@")[0].replace(/[^a-zA-Z]/g, " ").trim()
      : "Riskiyat";
    const name = derived
      ? derived.charAt(0).toUpperCase() + derived.slice(1)
      : "Riskiyat";

    setUserProfile({ name, email: email.trim() || "riskiyat@susuvault.app" });
    showToast(`Welcome back, ${name}`);
    router.push("/dashboard");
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
            className="w-full rounded-full bg-[#0B4DFF] py-3.5 text-[15px] font-semibold text-white hover:bg-[#0940D6] transition-colors shadow-lg shadow-[#0B4DFF]/25 mt-2"
          >
            {isSignup ? "Create account" : "Log in"}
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
