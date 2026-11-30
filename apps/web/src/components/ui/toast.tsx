"use client";

import { useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";

export type ToastTone = "neutral" | "done" | "error";

interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  body?: string;
}

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function toast(title: string, opts: { tone?: ToastTone; body?: string; ms?: number } = {}) {
  const t: Toast = { id: nextId++, tone: opts.tone ?? "neutral", title, body: opts.body };
  // One message at a time: the newest replaces the one before it, and a
  // repeated title replaces itself. An error stays beside it until it times out.
  toasts = [...toasts.filter((x) => x.tone === "error" && x.title !== title).slice(-1), t];
  emit();
  const ms = opts.ms ?? (t.tone === "error" ? 9000 : 5000);
  setTimeout(() => dismiss(t.id), ms);
  return t.id;
}

export function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

const empty: Toast[] = [];

// Phones show messages at the bottom, clear of the trade window at the top of
// the page; wide screens at the top right, under the header.
export function Toaster() {
  const list = useSyncExternalStore(subscribe, () => toasts, () => empty);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-end lg:bottom-auto lg:top-24 lg:pb-4">
      {list.map((t) => (
        <div
          key={t.id}
          role={t.tone === "error" ? "alert" : "status"}
          className={cx(
            "pointer-events-auto w-full max-w-sm notch px-4 py-3 text-[15px] shadow-[0_12px_40px_rgba(0,0,0,0.45)]",
            t.tone === "error" ? "bg-alert-bg text-alert" : "bg-raise text-ink",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-medium">{t.title}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="-mr-1 -mt-0.5 notch px-1.5 text-muted hover:text-ink"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
          {t.body && <p className={cx("mt-0.5 text-sm", t.tone === "error" ? "text-alert/90" : "text-muted")}>{t.body}</p>}
        </div>
      ))}
    </div>
  );
}
