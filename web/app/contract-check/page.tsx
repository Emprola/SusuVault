"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { callHello } from "@/lib/contract";

export default function ContractCheckPage() {
  const [name, setName] = useState("SusuVault");
  const [result, setResult] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function runCheck(targetName: string) {
    setLoading(true);
    setError(null);
    try {
      const response = await callHello(targetName.trim() || "Dev");
      setResult(response);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error ? err.message : "Failed to reach Stellar testnet."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      try {
        const response = await callHello("SusuVault");
        if (!cancelled) setResult(response);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to reach Stellar testnet."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#0B1120] text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between text-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to SusuVault
          </Link>
          <Link
            href="/dashboard"
            className="text-[#38BDF8] hover:underline font-medium"
          >
            Open Dashboard
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
              Stellar Testnet Check
            </p>
            <h1 className="text-xl font-bold mt-1">
              SusuVault Contract Connection
            </h1>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCheck(name);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter a name"
              className="flex-1 rounded-xl bg-[#0B1120] border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#38BDF8]"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#38BDF8] px-4 py-2 text-sm font-semibold text-[#0B1120] disabled:opacity-50"
            >
              {loading ? "Calling..." : "Call"}
            </button>
          </form>

          <div className="rounded-xl bg-[#0B1120] border border-slate-800 p-4 text-sm">
            {loading && (
              <p className="text-slate-400">
                Calling live contract on testnet...
              </p>
            )}

            {!loading && error && (
              <div className="space-y-3">
                <p className="text-red-400">Error: {error}</p>
                <button
                  type="button"
                  onClick={() => runCheck(name)}
                  className="text-xs font-medium text-[#38BDF8] underline"
                >
                  Retry request
                </button>
              </div>
            )}

            {!loading && !error && result && (
              <div className="space-y-1">
                <p className="text-xs text-slate-400">Contract response:</p>
                <code className="block font-mono text-[#38BDF8]">
                  {JSON.stringify(result)}
                </code>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
