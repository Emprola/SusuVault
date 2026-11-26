"use client";

import { ChevronDown, Eye, EyeOff } from "lucide-react";

interface AuthFieldsProps {
  isSignup: boolean;
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  password: string;
  showPassword: boolean;
  acceptedTerms: boolean;
  onChangeFullName: (v: string) => void;
  onChangeEmail: (v: string) => void;
  onChangeCountryCode: (v: string) => void;
  onChangePhone: (v: string) => void;
  onChangePassword: (v: string) => void;
  onTogglePassword: () => void;
  onChangeTerms: (v: boolean) => void;
}

const INPUT_CLASS =
  "w-full rounded-xl bg-white px-4 py-3 text-sm text-[#0B1120] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]";

export function AuthFields(props: AuthFieldsProps) {
  return (
    <>
      {props.isSignup && (
        <div className="space-y-1.5">
          <label htmlFor="full-name" className="block text-xs font-semibold">
            Full name
          </label>
          <input
            id="full-name"
            type="text"
            value={props.fullName}
            onChange={(e) => props.onChangeFullName(e.target.value)}
            placeholder="Enter your full name"
            required
            className={INPUT_CLASS}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-xs font-semibold">
          Email address
        </label>
        <input
          id="email"
          type="email"
          value={props.email}
          onChange={(e) => props.onChangeEmail(e.target.value)}
          placeholder="Enter your email address"
          required
          className={INPUT_CLASS}
        />
      </div>

      {props.isSignup && (
        <div className="space-y-1.5">
          <label htmlFor="phone" className="block text-xs font-semibold">
            Phone number
          </label>
          <div className="flex items-center rounded-xl bg-white px-3 py-1.5 text-[#0B1120] focus-within:ring-2 focus-within:ring-[#38BDF8]">
            <div className="relative flex items-center pr-2.5 border-r border-slate-300">
              <select
                aria-label="Country dialing code"
                value={props.countryCode}
                onChange={(e) => props.onChangeCountryCode(e.target.value)}
                className="appearance-none bg-transparent pr-5 py-1.5 text-xs font-semibold text-[#0B1120] focus:outline-none"
              >
                <option value="NG +234">NG +234</option>
                <option value="GH +233">GH +233</option>
                <option value="KE +254">KE +254</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-1 h-3.5 w-3.5 text-slate-600" />
            </div>
            <input
              id="phone"
              type="tel"
              value={props.phone}
              onChange={(e) => props.onChangePhone(e.target.value)}
              placeholder="801 234 5678"
              className="flex-1 bg-transparent pl-3 py-1.5 text-sm text-[#0B1120] placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-xs font-semibold">
          Password
        </label>
        <div className="relative flex items-center">
          <input
            id="password"
            type={props.showPassword ? "text" : "password"}
            value={props.password}
            onChange={(e) => props.onChangePassword(e.target.value)}
            placeholder={
              props.isSignup ? "Create a password" : "Enter your password"
            }
            required
            className="w-full rounded-xl bg-white pl-4 pr-11 py-3 text-sm text-[#0B1120] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
          />
          <button
            type="button"
            onClick={props.onTogglePassword}
            aria-label={props.showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 text-slate-600 hover:text-[#0B1120]"
          >
            {props.showPassword ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {props.isSignup && (
        <label className="flex items-start gap-2.5 pt-1 text-[11px] text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={props.acceptedTerms}
            onChange={(e) => props.onChangeTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0B4DFF]"
          />
          <span>
            I agree to SusuVault&apos;s{" "}
            <span className="text-[#38BDF8] font-medium">Terms of Service</span>{" "}
            and{" "}
            <span className="text-[#38BDF8] font-medium">Privacy Policy</span>.
          </span>
        </label>
      )}
    </>
  );
}
