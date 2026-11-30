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

/** The site header's height: on wide screens the scene frames the bridge below it. */
const HEADER = 64;

/**
 * Steps read down the page over the trade's scene, which acts each one out
 * as it crosses the middle of the screen. On wide screens the scene fills
 * the whole height behind the steps and frames the bridge beside them; on
 * narrow ones it is a band across the top that the steps pass under. It is
 * never a picture in a box. Without a graphics card each step shows its
 * flat diagram instead.
 */
export function SceneSteps({ steps, level = 3, className }: { steps: SceneStep[]; level?: 2 | 3; className?: string }) {
  const [active, setActive] = useState(0);
  const [flat, setFlat] = useState(false);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const list = useRef<HTMLOListElement>(null);
  // How much of the scene's right side the steps cover on wide screens.
  const [beside, setBeside] = useState(0);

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

  useEffect(() => {
    const el = list.current;
    if (!el || flat) return;
    const measure = () => setBeside(Math.max(0, Math.round(document.documentElement.clientWidth - el.getBoundingClientRect().left + 24)));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [flat]);

  const { value: shot } = useBeats(steps[active].beats, active);
  const Title = level === 2 ? "h2" : "h3";
  const settled = shot.stage.status === "settled";
  return (
    <div className={cx("relative", className)}>
      {!flat && (
        <div className="sticky top-16 z-10 h-[42svh] min-h-[16rem] lg:top-0 lg:z-0 lg:-mb-[100svh] lg:h-[100svh]">
          <TradeStage
            state={shot.stage}
            plates={shot.plates}
            label={steps[active].flat.label}
            overlap={{ top: HEADER + 12, bottom: 0, right: beside }}
            className="scene-fade-wide h-full w-full"
            onUnavailable={() => setFlat(true)}
          />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-[linear-gradient(180deg,transparent,var(--color-ground))] lg:hidden" />
          {/* The trade bar's state, as a game HUD over the scene: the revision and both lamps. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-3 sm:top-4 lg:top-[calc(4rem+1.5rem)]">
            <div className="shell">
              <div className="flex w-fit items-center gap-2.5 notch bg-ground/85 px-3 py-1.5">
                <span key={shot.stage.version} className="figure-in font-pixel text-[20px] text-frost">
                  Revision {shot.stage.version}
                </span>
                <Lamp side="maker" lit={shot.stage.left.ready || settled} className="h-5 w-5" />
                <Lamp side="taker" lit={shot.stage.right.ready || settled} className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="shell relative">
        <ol
          ref={list}
          className={cx("flex flex-col gap-6", flat ? "lg:grid lg:grid-cols-2" : "mt-6 lg:ml-auto lg:mt-0 lg:w-[min(32rem,40%)] lg:gap-8 lg:pb-[30svh] lg:pt-[24svh]")}
        >
          {steps.map((s, i) => (
            <li
              key={s.title}
              ref={(el) => {
                items.current[i] = el;
              }}
              data-step={i}
              className="flex flex-col"
            >
              <div
                className={cx(
                  "flex flex-col gap-3 notch notch-lg slab bg-surface p-6 transition-opacity duration-300 sm:p-8",
                  !flat && "lg:bg-surface/90 lg:backdrop-blur-md",
                  !flat && i !== active && "lg:opacity-55",
                )}
              >
                <Title className={cx("font-pixel leading-none", level === 2 ? "text-[2.5rem]" : "text-[2.3rem]")}>{s.title}</Title>
                <p className="text-[17px] text-muted">{s.body}</p>
                {flat && <PaneDiagram state={s.flat} className="mt-2 w-full max-w-[30rem]" />}
                {s.extra}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
