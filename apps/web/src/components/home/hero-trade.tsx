"use client";

import Link from "next/link";
import { asset } from "@/lib/site";
import { roomsDeployed } from "@/lib/chain/config";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { PaneDiagram } from "@/components/brand/pane-diagram";
import { Lamp } from "@/components/room/lamp";
import { GNOT, LANTERN, MOSS, side, WGNOT } from "@/components/trade/stage-demo";
import type { StageHandle, StageItem, StageState } from "@/components/trade/stage";
import { TradeStage, type Plate } from "@/components/trade/trade-stage";
import { Button, buttonClass } from "@/components/ui/button";
import { cx } from "@/lib/cx";

// The first screen is a trade you can run, on the same bridge every room
// shows. The gnome is ready; you hold your Ready. Let go early and nothing
// moves; hold it through and the window opens and both offers cross at once.
// Take something back and both Readys clear. These are the realm's rules,
// played with practice goods: nothing here touches a chain.

type Phase = "arriving" | "theirs" | "holding" | "dropped" | "cleared" | "mine" | "traded";

interface Demo {
  phase: Phase;
  version: number;
  /** Your things still on the bridge. */
  gave: StageItem[];
  theirReady: boolean;
  myReady: boolean;
  settled: boolean;
}

const YOURS = [GNOT, LANTERN];
const THEIRS = [WGNOT, MOSS];
const START: Demo = { phase: "arriving", version: 5, gave: YOURS, theirReady: false, myReady: false, settled: false };
/** How long Ready has to be held. */
const HOLD_MS = 950;

const WORDS: Record<Phase, { title: string; line: string }> = {
  arriving: { title: "Try it here", line: "You are on the left. The gnome has put in two things too." },
  theirs: { title: "The gnome is ready", line: "Hold Ready. Let go early and nothing moves." },
  holding: { title: "Keep holding", line: "You are agreeing to exactly what is on the bridge." },
  dropped: { title: "Nothing moved", line: "No Ready, no trade. Your things are still yours." },
  cleared: { title: "Ready cleared", line: "Any change puts both lanterns out. Look again." },
  mine: { title: "Their turn", line: "The gnome is looking at the same contents." },
  traded: { title: "Both, at once", line: "In a real room this is one transaction on Gno.land." },
};

/** What each waiting phase turns into, and when. */
const NEXT: Partial<Record<Phase, { after: number; to: Partial<Demo> }>> = {
  arriving: { after: 1900, to: { phase: "theirs", theirReady: true } },
  dropped: { after: 2400, to: { phase: "theirs", theirReady: true } },
  cleared: { after: 2600, to: { phase: "theirs", theirReady: true } },
  mine: { after: 1200, to: { phase: "traded", theirReady: true, settled: true } },
};

const SHADE = (
  <>
    <div aria-hidden className="hero-scrim-top pointer-events-none absolute inset-x-0 top-0" />
    <div aria-hidden className="hero-scrim-bottom pointer-events-none absolute inset-x-0 bottom-0" />
  </>
);

export function HeroTrade({ intro, keys }: { intro: ReactNode; keys: ReactNode }) {
  const [demo, setDemo] = useState<Demo>(START);
  const [flat, setFlat] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const [cover, setCover] = useState({ top: 0, bottom: 0 });
  const [over, setOver] = useState(false);

  const section = useRef<HTMLElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const key = useRef<HTMLButtonElement>(null);
  const stage = useRef<StageHandle | null>(null);
  const holding = useRef<number | null>(null);
  const latest = useRef(demo);
  useEffect(() => {
    latest.current = demo;
  }, [demo]);

  // The scene frames the bridge between the words above and the bar below.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const top = head.current ? head.current.getBoundingClientRect().bottom - box.top : 0;
      const bottom = bar.current ? box.bottom - bar.current.getBoundingClientRect().top : 0;
      setCover({ top: Math.round(top), bottom: Math.round(bottom) });
    };
    const ro = new ResizeObserver(measure);
    for (const node of [el, head.current, bar.current]) if (node) ro.observe(node);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const next = NEXT[demo.phase];
    // With the scene still loading, the gnome waits for you to see him.
    if (!next || (demo.phase === "arriving" && !drawn && !flat)) return;
    const t = window.setTimeout(() => setDemo((d) => ({ ...d, ...next.to })), next.after);
    return () => window.clearTimeout(t);
  }, [demo.phase, drawn, flat]);

  const fill = (p: number) => {
    key.current?.style.setProperty("--hold", p.toFixed(3));
    stage.current?.charge(p);
  };

  const stopHold = () => {
    if (holding.current !== null) cancelAnimationFrame(holding.current);
    holding.current = null;
  };
  useEffect(() => stopHold, []);

  const commit = () => {
    stopHold();
    fill(0);
    setDemo((d) =>
      d.settled || d.myReady
        ? d
        : d.theirReady
          ? { ...d, phase: "traded", myReady: true, settled: true }
          : { ...d, phase: "mine", myReady: true },
    );
  };

  const press = () => {
    const d = latest.current;
    if (d.settled || d.myReady || holding.current !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      commit();
      return;
    }
    const from = performance.now();
    setDemo((s) => ({ ...s, phase: "holding" }));
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - from) / HOLD_MS));
      fill(p);
      if (p >= 1) {
        holding.current = null;
        commit();
      } else holding.current = requestAnimationFrame(step);
    };
    holding.current = requestAnimationFrame(step);
  };

  const release = () => {
    if (holding.current === null) return;
    stopHold();
    fill(0);
    setDemo((d) => ({ ...d, phase: "dropped" }));
  };

  const change = (gave: StageItem[]) => {
    stopHold();
    fill(0);
    setDemo((d) => (d.settled ? d : { ...d, phase: "cleared", gave, version: d.version + 1, myReady: false, theirReady: false }));
  };

  const again = () => setDemo({ ...START, gave: YOURS });

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (e.repeat) return;
    if (latest.current.settled) again();
    else press();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    release();
  };

  // On the bridge itself: your things can be picked back up.
  const thingAt = (e: { clientX: number; clientY: number; target: EventTarget }) => {
    if ((e.target as HTMLElement).closest("a,button")) return null;
    const d = latest.current;
    if (d.settled || d.gave.length < 2) return null;
    const hit = stage.current?.itemAt(e.clientX, e.clientY);
    return hit && hit.half === "left" ? hit.key : null;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const at = thingAt(e);
    stage.current?.hover(at);
    setOver(!!at);
  };
  const onClick = (e: MouseEvent) => {
    const at = thingAt(e);
    if (!at) return;
    stage.current?.hover(null);
    setOver(false);
    change(latest.current.gave.filter((i) => i.key !== at));
  };

  const onHandle = useCallback((h: StageHandle | null) => {
    stage.current = h;
  }, []);

  const state: StageState = {
    left: side("left", { items: demo.gave, ready: demo.myReady }),
    right: side("right", { items: THEIRS, ready: demo.theirReady }),
    version: demo.version,
    status: demo.settled ? "settled" : "open",
    expired: false,
  };
  const note = (ready: boolean) => (demo.settled ? "Received" : ready ? "Ready" : undefined);
  const plates: { left: Plate; right: Plate } = {
    left: { name: "You", tone: "maker", note: note(demo.myReady) },
    right: { name: "Gnome", tone: "taker", note: note(demo.theirReady) },
  };
  const words = WORDS[demo.phase];
  const whole = demo.gave.length === YOURS.length;
  const label = `A practice trade on a bridge in a night forest. ${words.title}. ${words.line}`;

  return (
    <section
      ref={section}
      onPointerMove={onMove}
      onClick={onClick}
      data-phase={demo.phase}
      className={cx(
        "hero-trade relative isolate flex h-[max(28rem,calc(100svh-5.5rem-var(--tabs)))] flex-col overflow-hidden lg:h-[max(34rem,calc(100dvh-6.1rem))]",
        over && "cursor-pointer",
      )}
    >
      {/* The still forest holds the screen until the live one has drawn. */}
      <div aria-hidden className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: `url(${asset("/scenes/forest-night.webp")})` }} />
      {!flat && (
        <TradeStage
          state={state}
          plates={plates}
          label={label}
          shot="hero"
          shade={SHADE}
          alwaysInset
          overlap={cover}
          className="absolute! inset-0"
          onHandle={onHandle}
          onDrawn={() => setDrawn(true)}
          onUnavailable={() => setFlat(true)}
        />
      )}

      <div className="shell pointer-events-none relative z-10 flex flex-1 flex-col pb-4 lg:pb-6">
        {/* On wide screens the headline has the top to itself and the words move into the dock below. */}
        <div ref={head} className="@container flex flex-col">
          <h1 className="font-pixel -ml-[0.035em] whitespace-nowrap pt-1 text-[length:19.45cqi] leading-[0.9]! lg:pt-0 lg:text-[length:min(19.45cqi,28dvh)] xl:pb-[0.08em]">
            <span className="hero-word-both">Both</span> or <span className="hero-word-nothing">nothing</span>
          </h1>
          <div className="mt-4 hidden gap-4 lg:mt-7 lg:flex lg:flex-row lg:items-start lg:justify-between lg:gap-12 xl:hidden">
            <div className="text-shadow-scene max-w-[34rem] text-pretty text-[15px] leading-[1.45] text-frost sm:text-[17px] lg:text-[18px]">{intro}</div>
            <div className="pointer-events-auto hidden shrink-0 flex-wrap gap-3 lg:flex">{keys}</div>
          </div>
        </div>

        {flat ? (
          <div className="flex flex-1 items-center justify-center py-6">
            <PaneDiagram
              className="w-full max-w-[34rem]"
              state={{
                maker: demo.settled ? ["taker", "taker"] : demo.gave.map(() => "maker" as const),
                taker: demo.settled ? ["maker", "maker"] : ["taker", "taker"],
                version: demo.version,
                makerLit: demo.myReady,
                takerLit: demo.theirReady,
                label,
              }}
            />
          </div>
        ) : (
          <div className="min-h-[min(15rem,28svh)] flex-1 lg:min-h-0" />
        )}

        <div ref={bar} className="flex flex-col gap-3 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,41rem)_minmax(0,1fr)] xl:items-center xl:gap-7">
          <div className="text-shadow-scene hidden max-w-[19rem] text-pretty text-[15px] text-frost xl:block">{intro}</div>
          <div className="notch notch-lg slab pointer-events-auto mx-auto flex w-full max-w-[46rem] flex-col gap-3 bg-surface/92 p-3 backdrop-blur-md sm:p-4 sm:pl-5 md:flex-row md:items-center md:gap-5">
            <div className="flex min-w-0 flex-1 flex-col gap-1" aria-live="polite">
              <div className="flex items-center gap-2.5">
                <p key={demo.phase} className="figure-in font-pixel whitespace-nowrap text-[28px] leading-none sm:text-[32px]">
                  {words.title}
                </p>
                <Lamp side="maker" lit={demo.myReady || demo.settled} className="ml-auto h-5 w-5 md:ml-1" />
                <Lamp side="taker" lit={demo.theirReady || demo.settled} className="h-5 w-5" />
              </div>
              <p className="text-[13px] leading-snug text-muted max-sm:min-h-[2.75em] sm:text-[15px]">{words.line}</p>
            </div>
            <div className="flex shrink-0 gap-2 sm:gap-3">
              {demo.settled ? (
                <>
                  <Button variant="secondary" size="lg" onClick={again} className="w-full max-lg:w-auto max-lg:px-5 md:w-[15rem]">
                    Trade again
                  </Button>
                  <Link href={roomsDeployed ? "/trade" : "/practice"} className={buttonClass("primary", "lg", "flex-1 justify-center lg:hidden")}>
                    {roomsDeployed ? "Open a real room" : "Practice rooms"}
                  </Link>
                </>
              ) : (
                <>
                  <Button variant="quiet" size="lg" onClick={() => change(whole ? [GNOT] : YOURS)} className="px-4 text-[21px] max-lg:hidden sm:px-5">
                    {whole ? "Take one back" : "Put it back"}
                  </Button>
                  <button
                    ref={key}
                    type="button"
                    disabled={demo.myReady}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      press();
                    }}
                    onPointerUp={release}
                    onPointerCancel={release}
                    onKeyDown={onKeyDown}
                    onKeyUp={onKeyUp}
                    onBlur={release}
                    onContextMenu={(e) => e.preventDefault()}
                    // A click with no pointer and no key behind it comes from assistive technology.
                    onClick={(e) => {
                      if (e.detail === 0) commit();
                    }}
                    className="hold-key font-pixel notch key flex h-[54px] flex-1 touch-none select-none min-w-0 items-center justify-center whitespace-nowrap px-3 pb-[3px] text-[25px] sm:px-5 md:w-[12rem] md:flex-none"
                  >
                    <span className="relative">{demo.myReady ? "You are ready" : demo.phase === "holding" ? "Keep holding" : "Hold to ready"}</span>
                  </button>
                </>
              )}
            </div>
          </div>
          
          <div className="pointer-events-auto hidden flex-col items-end gap-2.5 justify-self-end xl:flex [&>*]:w-[13rem]">{keys}</div>
        </div>
      </div>
    </section>
  );
}
