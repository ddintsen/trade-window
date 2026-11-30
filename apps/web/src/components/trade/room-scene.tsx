"use client";

import { useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { useBeats, useReducedMotion, type Beat } from "./beats";
import type { Shot } from "./scene-steps";
import type { StageState } from "./stage";
import { TradeStage, type Plate } from "./trade-stage";

/** A control that sits on the scene: a solid dark tile, never a bare link. */
export const sceneControl =
  "inline-flex h-10 w-fit items-center gap-2 notch bg-ground/75 px-3.5 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-ground";

/**
 * A settled trade from the top: both offers back on their own sides, the
 * maker's lantern, then the second ready mark and the swap.
 */
function replay(live: Shot): Beat<Shot>[] {
  const quiet = (p: Plate): Plate => ({ name: p.name, tone: "muted" });
  const before: StageState = { ...live.stage, status: "open", expired: false, left: { ...live.stage.left, ready: false }, right: { ...live.stage.right, ready: false } };
  const first = live.stage.left.side === "maker" ? "left" : "right";
  const lit: StageState = { ...before, [first]: { ...before[first], ready: true } };
  const plates = { left: quiet(live.plates.left), right: quiet(live.plates.right) };
  return [
    { value: { stage: before, plates }, hold: 1300 },
    { value: { stage: lit, plates: { ...plates, [first]: { ...live.plates[first], note: "Ready" } } }, hold: 1100 },
    { value: live, hold: 0 },
  ];
}

/**
 * The room's scene. A settled room can play its trade again; a link with
 * ?replay plays it as soon as the scene has drawn, as the start page's
 * receipt does.
 */
export function RoomScene({
  state,
  plates,
  label,
  overlap,
  className,
  onUnavailable,
}: {
  state: StageState;
  plates: { left: Plate; right: Plate };
  label: string;
  overlap: { top: number; bottom: number };
  className?: string;
  onUnavailable?: () => void;
}) {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const settled = state.status === "settled";
  const live: Shot = { stage: state, plates };
  const { value, done } = useBeats(run > 0 && settled ? replay(live) : [{ value: live, hold: 0 }], run);

  const again =
    settled && !reduced ? (
      <div
        className="pointer-events-none absolute inset-x-0 bottom-3 lg:bottom-[var(--lift)]"
        style={{ "--lift": `${overlap.bottom + 16}px` } as CSSProperties}
      >
        <div className="shell flex justify-end">
          <button type="button" disabled={!done} onClick={() => setRun((r) => r + 1)} className={cx(sceneControl, "pointer-events-auto disabled:cursor-default disabled:opacity-60")}>
            <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.8" />
              <path d="M2.5 2.5v3h3" />
            </svg>
            Watch it cross again
          </button>
        </div>
      </div>
    ) : null;

  return (
    <TradeStage
      state={value.stage}
      plates={value.plates}
      label={label}
      overlap={overlap}
      className={className}
      overlay={again}
      onDrawn={() => {
        if (settled && new URLSearchParams(window.location.search).has("replay")) setRun(1);
      }}
      onUnavailable={onUnavailable}
    />
  );
}
