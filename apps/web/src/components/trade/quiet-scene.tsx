"use client";

import type { StageState } from "./stage";
import { TradeStage, type Plate } from "./trade-stage";

const NONE: Plate = { name: "", tone: "muted" };

const SCENES = {
  // Page not found: one gnome by its lit lantern, looking around for the way,
  // and the booth's sign says where it is.
  lost: {
    label: "A gnome stands alone by its lit lantern at the end of the bridge, looking around. The booth's sign reads 404.",
    ready: true,
    sign: "404",
  },
  // Nothing here yet: a gnome waits on its shore, and the other side of the
  // bridge is empty.
  waiting: {
    label: "A gnome waits at one end of an empty bridge; nobody is on the other side yet.",
    ready: false,
    sign: "",
  },
} as const;

/** The trade's scene with nobody trading, for pages with nothing to show yet. */
export function QuietScene({ kind, className }: { kind: keyof typeof SCENES; className?: string }) {
  const s = SCENES[kind];
  const state: StageState = {
    left: { side: "maker", present: true, ready: s.ready, watched: false, items: [] },
    right: { side: "taker", present: false, ready: false, watched: false, items: [] },
    version: 1,
    status: "open",
    expired: false,
    sign: s.sign,
    searching: kind === "lost",
  };
  return <TradeStage state={state} plates={{ left: NONE, right: NONE }} label={s.label} overlap={{ top: 0, bottom: 0 }} className={className} />;
}
