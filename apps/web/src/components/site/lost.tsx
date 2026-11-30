"use client";

import { useEffect, useRef, useState } from "react";
import { QuietScene } from "@/components/trade/quiet-scene";
import { LinkButton } from "@/components/ui/button";

/**
 * Page not found, in the forest: the lost gnome's scene fills the screen
 * behind the words on wide screens, and the rest of the screen below them on
 * narrow ones. Without WebGL only the words stay.
 */
export function Lost() {
  const words = useRef<HTMLDivElement>(null);
  const [beside, setBeside] = useState(0);
  const [sceneless, setSceneless] = useState(false);
  useEffect(() => {
    const el = words.current;
    if (!el) return;
    const measure = () => setBeside(Math.round(el.getBoundingClientRect().right + 32));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section className={sceneless ? "relative" : "relative isolate flex min-h-[calc(100svh-4rem)] flex-col lg:block"}>
      {!sceneless && (
        <>
          <QuietScene
            kind="lost"
            overlap={{ top: 0, bottom: 0, left: beside }}
            onUnavailable={() => setSceneless(true)}
            className="scene-fade order-2 min-h-[18rem] flex-1 lg:absolute lg:inset-0"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(11_14_13/0.82)_0%,rgb(11_14_13/0.5)_30%,transparent_56%)] lg:block" />
        </>
      )}
      <div className="shell relative z-10 order-1 pb-4 pt-12 lg:flex lg:min-h-[calc(100svh-4rem)] lg:items-center lg:py-16">
        <div ref={words} className="flex max-w-[32rem] flex-col items-start gap-5">
          <h1 className="font-pixel text-shadow-scene text-[clamp(3rem,2.3rem+2.4vw,4.5rem)]">There is nothing at this address</h1>
          <p className="text-shadow-scene text-[17px] text-muted">The link may be mistyped, or the page moved when Trade Window went on chain.</p>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/practice" variant="primary">
              Practice rooms
            </LinkButton>
            <LinkButton href="/trade" variant="secondary">
              Rooms
            </LinkButton>
            <LinkButton href="/" variant="quiet">
              Start page
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
