"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * On wide screens its children sit in the page as they always did. Below that
 * they move into a sheet that rises from the bottom, opened by one key pinned
 * above the tab bar. The browser's back closes the sheet before it leaves the
 * page. The children are rendered once, so what was typed stays.
 */
export function PhoneSheet({ label, title, children, className, startOpen = false }: { label: string; title: string; children: ReactNode; className?: string; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const pushed = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const key = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    if (pushed.current) window.history.back();
    else setOpen(false);
  }, []);

  const show = () => {
    window.history.pushState({ ...window.history.state, twSheet: true }, "");
    pushed.current = true;
    setOpen(true);
  };

  useEffect(() => {
    const back = () => {
      pushed.current = false;
      setOpen(false);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  useEffect(() => {
    if (!open || window.matchMedia("(min-width: 1024px)").matches) return;
    const opener = key.current;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    panel.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", esc);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", esc);
      opener?.focus();
    };
  }, [open, close]);

  return (
    <>
      <div className="fixed inset-x-0 bottom-[var(--tabs)] z-30 bg-[linear-gradient(0deg,var(--color-ground)_55%,transparent)] px-4 pb-3 pt-6 lg:hidden">
        <button ref={key} type="button" onClick={show} aria-haspopup="dialog" className="font-pixel notch key mx-auto flex h-[54px] w-full max-w-[28rem] items-center justify-center bg-act pb-[3px] text-[25px] text-ground">
          {label}
        </button>
      </div>
      {open && <div aria-hidden onClick={close} className="fixed inset-0 z-40 bg-black/60 lg:hidden" />}
      <div
        ref={panel}
        tabIndex={-1}
        role={open ? "dialog" : undefined}
        aria-modal={open || undefined}
        aria-label={open ? title : undefined}
        className={cx(
          "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50 max-lg:mx-auto max-lg:flex max-lg:max-h-[90dvh] max-lg:max-w-[40rem] max-lg:flex-col max-lg:gap-4 max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:bg-ground max-lg:px-4 max-lg:pb-[calc(1.5rem+env(safe-area-inset-bottom))] max-lg:transition-transform max-lg:duration-300",
          open ? "max-lg:translate-y-0" : "max-lg:invisible max-lg:translate-y-full",
          className,
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-ground py-3 lg:hidden">
          <p className="font-pixel text-[26px] leading-none">{title}</p>
          <button type="button" onClick={close} className="notch flex h-11 items-center bg-control px-4 text-[15px] text-ink">
            Close
          </button>
        </div>
        {children}
      </div>
    </>
  );
}
