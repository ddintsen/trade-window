"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";

// On phones and upright tablets the site is an app: four places, always in
// thumb reach. Wide screens keep the header's links.

const TABS = [
  { href: "/", label: "Play", match: ["/"], icon: "M5 3h3v2h3v2h3v2h2v2h-2v2h-3v2H8v2H5z" },
  { href: "/trade", label: "Rooms", match: ["/trade", "/practice", "/request"], icon: "M3 3h6v14H3zM11 3h6v14h-6z" },
  { href: "/board", label: "Board", match: ["/board"], icon: "M3 3h14v3H3zM3 8.5h14v3H3zM3 14h9v3H3z" },
  { href: "/how", label: "How", match: ["/how", "/contract", "/launch"], icon: "M6 3h8v2h2v5h-2v2h-2v2H8v-4h2V8h2V6H8v2H4V5h2zM8 16h4v3H8z" },
];

export function TabBar() {
  const path = usePathname() ?? "/";
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid h-16 max-w-[40rem] grid-cols-4">
        {TABS.map((t) => {
          const on = t.match.some((m) => path === m || (m !== "/" && path.startsWith(`${m}/`)));
          return (
            <li key={t.href} className="flex">
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cx("relative flex flex-1 flex-col items-center justify-center gap-0.5 active:bg-control", on ? "text-ink" : "text-muted")}
              >
                {on && <span aria-hidden className="absolute inset-x-6 top-0 h-[3px] bg-act" />}
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
                  <path d={t.icon} />
                </svg>
                <span className="font-pixel text-[19px] leading-none">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
