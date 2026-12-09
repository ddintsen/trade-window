"use client";

import { usePathname } from "next/navigation";
import { asset } from "@/lib/site";
import { useSitePath } from "@/lib/site-path";

/**
 * The night forest behind every page that has no scene of its own: a still
 * rendered from the same voxel world as the trade window (no bridge, no
 * traders), darkened toward the bottom so text stays easy to read. The home
 * page and the trade rooms draw their own scenes, so they go without it.
 */
export function Backdrop() {
  const home = (usePathname() ?? "/") === "/";
  const path = useSitePath();
  if (home) return null;
  // Hidden, not removed: the same file also stands in for rooms it was not written for.
  const room = /^\/(trade|practice)\/\d+/.test(path);
  return (
    <div aria-hidden className={`pointer-events-none fixed inset-0 -z-10 ${room ? "hidden" : ""}`}>
      <div className="absolute inset-0 bg-cover bg-[center_30%]" style={{ backgroundImage: `url(${asset("/scenes/forest-night.webp")})` }} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_14_13/0.42)_0%,rgb(11_14_13/0.74)_42%,rgb(11_14_13/0.9)_100%)]" />
    </div>
  );
}
