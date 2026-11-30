"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PaneDiagram, type DiagramState } from "@/components/brand/pane-diagram";
import { Lamp } from "@/components/room/lamp";
import { cx } from "@/lib/cx";
import { useBeats, type Beat } from "./beats";
import type { StageState } from "./stage";
import { TradeStage, type Plate } from "./trade-stage";

/** What the bridge shows at one moment, nameplates included. */
export interface Shot {
  stage: StageState;
  plates: { left: Plate; right: Plate };
}

export interface SceneStep {
  title: string;
  body: string;
  /** What the bridge plays while this step is read. It rests on the last beat. */
  beats: Beat<Shot>[];
  /** The same step drawn flat, where there is no graphics card. */
  flat: DiagramState;
  extra?: ReactNode;
}

/** A step that shows one moment and holds it. */
export const still = (shot: Shot): Beat<Shot>[] => [{ value: shot, hold: 0 }];

/**
 * Steps read down the page beside the trade's scene, which acts each one
 * out as it crosses the middle of the screen. Without a graphics card each
 * step shows its flat diagram instead.
 */
export function SceneSteps({ steps, level = 3, className }: { steps: SceneStep[]; level?: 2 | 3; className?: string }) {
  const [active, setActive] = useState(0);
  const [flat, setFlat] = useState(false);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const el of items.current) if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  const { value: shot } = useBeats(steps[active].beats, active);
  const Title = level === 2 ? "h2" : "h3";
  return (
    <div className={cx("grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12", className)}>
      {!flat && (
        <div className="sticky top-16 z-10 -mx-4 h-[42vh] min-h-[16rem] sm:mx-0 lg:top-[max(6rem,calc(50dvh-18rem))] lg:h-[min(36rem,calc(100dvh-9rem))]">
          <TradeStage
            state={shot.stage}
            plates={shot.plates}
            label={steps[active].flat.label}
            overlap={{ top: 0, bottom: 0 }}
            className="notch notch-lg h-full w-full bg-[#0b0e0d]"
            onUnavailable={() => setFlat(true)}
          />
          {/* The trade bar's state, as a game HUD over the scene: the revision and both lamps. */}
          <div aria-hidden className="pointer-events-none absolute left-3 top-3 flex items-center gap-2.5 notch bg-ground/85 px-3 py-1.5 sm:left-4 sm:top-4">
            <span key={shot.stage.version} className="figure-in font-pixel text-[20px] text-frost">
              Revision {shot.stage.version}
            </span>
            <Lamp side="maker" lit={shot.stage.left.ready || shot.stage.status === "settled"} className="h-5 w-5" />
            <Lamp side="taker" lit={shot.stage.right.ready || shot.stage.status === "settled"} className="h-5 w-5" />
          </div>
        </div>
      )}
      <ol className={cx("flex flex-col gap-6", flat && "lg:col-span-2 lg:grid lg:grid-cols-2")}>
        {steps.map((s, i) => (
          <li
            key={s.title}
            ref={(el) => {
              items.current[i] = el;
            }}
            data-step={i}
            className="flex flex-col"
          >
            <div className={cx("flex flex-col gap-3 notch notch-lg slab bg-surface p-6 transition-opacity duration-300 sm:p-8", !flat && i !== active && "lg:opacity-55")}>
              <Title className={cx("font-pixel leading-none", level === 2 ? "text-[2.5rem]" : "text-[2.3rem]")}>{s.title}</Title>
              <p className="text-[17px] text-muted">{s.body}</p>
              {flat && <PaneDiagram state={s.flat} className="mt-2 w-full max-w-[30rem]" />}
              {s.extra}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
