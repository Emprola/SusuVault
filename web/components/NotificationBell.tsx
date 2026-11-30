"use client";

import { useState } from "react";
import { Bell, X } from "lucide-react";
import { useSusu } from "@/lib/susuvaultStore";

export function NotificationBell() {
  const { state } = useSusu();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="View notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#38BDF8] hover:bg-slate-800/70 transition-colors"
      >
        <Bell className="h-5 w-5" strokeWidth={2} />
        {state.notifications.length > 0 && (
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#38BDF8] ring-2 ring-[#0B1120]" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#F7F9FF] text-[#0B1120] p-4 shadow-2xl border border-[#0B4DFF]/10 z-50">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold">Notifications</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
              className="text-slate-400 hover:text-[#0B1120]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-3">
            {state.notifications.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#E0F2FE]/60 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#0B1120]">
                    {item.title}
                  </span>
                  <span className="text-slate-500">{item.time}</span>
                </div>
                <p className="text-slate-600 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
