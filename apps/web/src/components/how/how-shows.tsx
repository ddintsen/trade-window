"use client";

import { useState, useSyncExternalStore } from "react";
import { TradeStory } from "@/components/home/trade-story";
import { cx } from "@/lib/cx";
import { HowSteps } from "./how-steps";

// How it works opens as a scene. Wide screens play the steps here and the
// tricks on the start page; a phone has both here, behind one switch.

const NARROW = "(max-width: 1023px)";
const watch = (change: () => void) => {
  const q = window.matchMedia(NARROW);
  q.addEventListener("change", change);
  return () => q.removeEventListener("change", change);
};

export function HowShows() {
  const narrow = useSyncExternalStore(watch, () => window.matchMedia(NARROW).matches, () => false);
  const [tricks, setTricks] = useState(false);

  const choice = narrow ? (
    <div role="group" aria-label="What to watch" className="notch pointer-events-auto mt-1 grid w-full max-w-[22rem] grid-cols-2 gap-1 bg-surface/85 p-1">
      {["How it works", "Try to cheat"].map((label, i) => (
        <button key={label} type="button" aria-pressed={tricks === (i === 1)} onClick={() => setTricks(i === 1)} className={cx("notch font-pixel h-11 text-[20px]", tricks === (i === 1) ? "bg-raise text-ink" : "text-muted")}>
          {label}
        </button>
      ))}
    </div>
  ) : null;

  if (narrow && tricks) return <TradeStory first extra={choice} />;
  return (
    <HowSteps
      head={
        <header className="text-shadow-scene flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h1 className="font-pixel max-w-[46rem] text-balance text-[clamp(2rem,1.1rem+3.4vw,4.6rem)] leading-[0.92]!">
            Nothing moves until you are both ready on the same contents
          </h1>
          <p className="hidden max-w-[26rem] text-pretty text-[16px] text-frost lg:block lg:pb-1">
            A trade room is a small contract on Gno.land with two sides. It counts every change, and it swaps only what both
            people got ready on.
          </p>
          {choice}
        </header>
      }
    />
  );
}
