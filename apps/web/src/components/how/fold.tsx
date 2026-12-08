"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

/** An explanation that is open on a computer and waits for a tap on a phone. */
export function Fold({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const folded = !open && "max-lg:hidden";
  return (
    <section aria-labelledby={id} className="grid gap-4 notch notch-lg slab bg-surface p-5 sm:p-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
      <div className="flex flex-col gap-3">
        <h2 id={id} className="font-pixel text-[2.1rem] lg:text-[2.5rem]">
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-h-11 w-full items-center justify-between gap-4 text-left lg:hidden">
            {title}
            <svg aria-hidden viewBox="0 0 16 16" className={cx("h-5 w-5 shrink-0 text-muted transition-transform duration-150", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
          <span className="max-lg:hidden">{title}</span>
        </h2>
        {intro && <div className={cx("flex flex-col gap-3 text-[15px] text-muted", folded)}>{intro}</div>}
      </div>
      <div className={cx("min-w-0", folded)}>{children}</div>
    </section>
  );
}
