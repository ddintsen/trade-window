"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { QuietScene } from "./quiet-scene";

/** How far the page's panels reach up over its scene on wide screens, as in a room. */
const OVERLAP = 120;

/**
 * A page that opens over the forest the way a room opens over its bridge:
 * full width, the title riding the top of the scene and the page's panels
 * coming up over its lower edge on wide screens. A gnome waits at an empty
 * bridge. Without WebGL the page closes up.
 */
export function SceneHero({ head, children }: { head: ReactNode; children: ReactNode }) {
  const top = useRef<HTMLDivElement>(null);
  const [headHeight, setHeadHeight] = useState(0);
  const [sceneless, setSceneless] = useState(false);
  useEffect(() => {
    const el = top.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeadHeight(Math.round(el.offsetHeight)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [sceneless]);

  return (
    <div className="pb-10 lg:pb-14">
      <div className="relative">
        <div ref={top} className={cx("relative z-10", !sceneless && "lg:absolute lg:inset-x-0 lg:top-0")}>
          <div className="shell pt-10 lg:pt-14">{head}</div>
        </div>
        {!sceneless && (
          <QuietScene
            kind="waiting"
            overlap={{ top: headHeight + 8, bottom: OVERLAP }}
            onUnavailable={() => setSceneless(true)}
            className="scene-band -mt-2 h-[clamp(220px,58vw,320px)] sm:h-[clamp(300px,44vw,420px)] lg:mt-0 lg:h-[clamp(460px,calc(100svh-300px),640px)]"
          />
        )}
      </div>
      <div className={cx("relative z-10", sceneless ? "mt-10" : "mt-4 lg:-mt-[120px]")}>{children}</div>
    </div>
  );
}
