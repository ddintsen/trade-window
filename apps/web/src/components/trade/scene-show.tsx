"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { asset } from "@/lib/site";
import { PaneDiagram, type DiagramState } from "@/components/brand/pane-diagram";
import { cx } from "@/lib/cx";
import { useBeats, useReducedMotion, type Beat } from "./beats";
import type { CameraShot, StageHandle, StageState } from "./stage";
import { TradeStage, type Plate } from "./trade-stage";

/** What the bridge shows at one moment, nameplates included. */
export interface Shot {
  stage: StageState;
  plates: { left: Plate; right: Plate };
}

/** One moment of a chapter: the bridge, the camera and the words that name it. */
export interface Moment extends Shot {
  camera: CameraShot;
  words: string;
  /** The contract says no here: the words turn red and the camera takes the knock. */
  refused?: boolean;
}

export interface Chapter {
  /** On the picker, in full and short for phones. */
  tab: string;
  short: string;
  body: ReactNode;
  /** What the bridge plays. It rests on the last moment. */
  beats: Beat<Moment>[];
  /** The chapter drawn flat, where there is no graphics card. */
  flat: DiagramState;
}

/** How long a chapter rests on its last moment before the next one starts. */
const REST = 4600;

const SHADE = (
  <>
    <div aria-hidden className="hero-scrim-top pointer-events-none absolute inset-x-0 top-0" />
    <div aria-hidden className="hero-scrim-bottom pointer-events-none absolute inset-x-0 bottom-0" />
  </>
);

/**
 * A walkthrough that is the scene itself: the bridge fills the screen and
 * acts each chapter out, the moment is named in large letters on it, and the
 * picker along the bottom plays the chapters in turn or jumps to one. Nothing
 * is tied to scrolling.
 */
export function SceneShow({
  head,
  chapters,
  picker,
  first = false,
}: {
  head: ReactNode;
  chapters: Chapter[];
  /** What the picker chooses, for screen readers. */
  picker: string;
  /** It opens its page, so it fits under the header and the entry strip. */
  first?: boolean;
}) {
  const [at, setAt] = useState({ chapter: 0, run: 0 });
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [seen, setSeen] = useState(false);
  // Further down a page the scene is built once the visitor scrolls to it, so it
  // does not hold back the one at the top.
  const [near, setNear] = useState(first);
  const [flat, setFlat] = useState(false);
  const [cover, setCover] = useState({ top: 0, bottom: 0 });
  const reduced = useReducedMotion();
  const section = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const stage = useRef<StageHandle | null>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    const ahead = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    ahead.observe(el);
    return () => {
      io.disconnect();
      ahead.disconnect();
    };
  }, []);

  // The scene frames the bridge between the words above and the picker below.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      setCover({
        top: top.current ? Math.round(top.current.getBoundingClientRect().bottom - box.top) : 0,
        bottom: dock.current ? Math.round(box.bottom - dock.current.getBoundingClientRect().top) : 0,
      });
    };
    const ro = new ResizeObserver(measure);
    for (const node of [el, top.current, dock.current]) if (node) ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const chapter = chapters[at.chapter];
  // It waits on its first moment until it has been seen.
  const { value: moment } = useBeats(seen ? chapter.beats : chapter.beats.slice(0, 1), `${at.chapter}:${at.run}:${seen}`);
  const playing = !paused && onScreen && !reduced;
  const length = chapter.beats.reduce((sum, b) => sum + b.hold, REST);

  useEffect(() => {
    if (moment.refused && seen) stage.current?.knock();
  }, [moment, seen]);

  const go = (next: number) => setAt((a) => ({ chapter: (next + chapters.length) % chapters.length, run: a.run + 1 }));

  return (
    <div
      ref={section}
      className={cx(
        "relative isolate flex flex-col overflow-hidden",
        first ? "h-[max(30rem,calc(100svh-5.5rem-var(--tabs)))] lg:h-[max(34rem,calc(100dvh-6.1rem))]" : "h-[max(36rem,calc(100svh-4rem))] lg:h-[max(38rem,calc(100dvh-4rem))]",
      )}
    >
      <div aria-hidden className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: `url(${asset("/scenes/forest-night.webp")})` }} />
      {near && !flat && (
        <TradeStage
          state={moment.stage}
          plates={moment.plates}
          label={chapter.flat.label}
          shot={moment.camera}
          fence
          alwaysInset
          shade={SHADE}
          overlap={cover}
          className="absolute! inset-0"
          onHandle={(h) => {
            stage.current = h;
          }}
          onUnavailable={() => setFlat(true)}
        />
      )}

      <div className="shell pointer-events-none relative z-10 flex flex-1 flex-col pb-3 pt-6 lg:pb-5 lg:pt-8">
        <div ref={top}>{head}</div>

        {flat ? (
          <div className="flex min-h-0 flex-1 items-center justify-center py-4">
            <PaneDiagram state={chapter.flat} className="w-full max-w-[32rem]" />
          </div>
        ) : (
          <div className="min-h-0 flex-1" />
        )}

        <div ref={dock} className="pointer-events-auto flex flex-col gap-3 lg:gap-5">
          <div className="flex flex-col gap-1.5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <p
              key={`${at.chapter}:${moment.words}`}
              aria-live={playing ? "off" : "polite"}
              className={cx(
                "stamp text-shadow-scene font-pixel origin-bottom-left text-[clamp(2.4rem,1.1rem+5vw,6rem)] leading-[0.92]!",
                moment.refused && "text-alert",
              )}
            >
              {moment.words}
            </p>
            <div className="text-shadow-scene min-h-[4.35em] max-w-[31rem] shrink-0 text-pretty text-[14px] leading-[1.45] text-frost sm:text-[16px] lg:w-[31rem]">
              {chapter.body}
            </div>
          </div>

          <div className="flex items-stretch gap-1 sm:gap-2">
            <div role="group" aria-label={picker} className="grid flex-1 grid-flow-col auto-cols-fr gap-1 sm:gap-2">
              {chapters.map((c, i) => {
                const on = i === at.chapter;
                return (
                  <button
                    key={c.tab}
                    type="button"
                    aria-pressed={on}
                    onClick={() => go(i)}
                    className={cx(
                      "notch font-pixel relative isolate flex h-12 min-w-0 items-center justify-center overflow-hidden whitespace-nowrap px-1 pb-[3px] text-[17px] backdrop-blur-md min-[360px]:text-[19px] sm:h-14 sm:text-[23px]",
                      on ? "bg-raise text-ink" : "bg-surface/85 text-muted hover:bg-control hover:text-ink",
                    )}
                  >
                    {on && !reduced && (
                      <span
                        key={at.run}
                        aria-hidden
                        className="show-fill -z-10"
                        style={{ animationDuration: `${length}ms`, animationPlayState: playing ? "running" : "paused" }}
                        onAnimationEnd={() => go(at.chapter + 1)}
                      />
                    )}
                    <span className="hidden md:inline">{c.tab}</span>
                    <span className="md:hidden">{c.short}</span>
                  </button>
                );
              })}
            </div>
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play" : "Pause"}
                className="notch flex w-10 shrink-0 items-center justify-center bg-surface/85 text-ink backdrop-blur-md hover:bg-control sm:w-14"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4 sm:h-5 sm:w-5" fill="currentColor" aria-hidden shapeRendering="crispEdges">
                  {paused ? <path d="M4 2h2v1h2v1h2v1h2v2h2v2h-2v2h-2v1H8v1H6v1H4z" /> : <path d="M3 2h4v12H3zM9 2h4v12H9z" />}
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
