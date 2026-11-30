"use client";

import type { ReactNode } from "react";
import { ItemIcon } from "@/components/trade/item-tile";
import type { IconLook } from "@/components/trade/use-item-icon";
import { buttonClass } from "@/components/ui/button";
import { WUGNOT_KEY } from "@/lib/chain/config";
import { itemPicture } from "@/lib/chain/token-logos";
import { cx } from "@/lib/cx";
import { LANTERNS } from "@/lib/venue/practice";

// The trust cards' pictures, built from the trade window's own parts: the
// rendered items in their slots, the marks and the keys. Pointing at a card
// plays its moment (a fake shivers, a key presses, an item goes home); with
// reduced motion they stay still.

const look = (shape: IconLook["shape"], symbol: string, kind: "coin" | "token" | "nft", denom: string, side: IconLook["side"], tier: IconLook["tier"] = 2, badge = ""): IconLook => ({
  shape,
  symbol,
  logo: kind === "token" && denom.startsWith("fake/") ? null : itemPicture(kind, denom),
  side,
  tier,
  badge,
});

function Slot({ item, count, mark, markTone = "text-frost", className }: { item: IconLook; count?: string; mark?: string; markTone?: string; className?: string }) {
  return (
    <span className={cx("relative block w-[5.5rem] shrink-0 notch bg-[rgb(0_0_0/0.26)] sm:w-24", className)}>
      <ItemIcon look={item} size="sm" />
      {count && <span className="font-pixel text-shadow-count pointer-events-none absolute bottom-1 right-1.5 text-[20px] text-ink">{count}</span>}
      {mark && <span className={cx("text-shadow-count pointer-events-none absolute left-1.5 top-1 text-[12px] font-semibold", markTone)}>{mark}</span>}
    </span>
  );
}

function Well({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("notch well flex flex-col justify-center gap-3 p-4 text-[15px] lg:min-h-[12rem]", className)}>{children}</div>;
}

export function FakeMock() {
  return (
    <Well>
      <div className="flex items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Slot item={look("wrapped", "wGNOT", "token", WUGNOT_KEY, "taker")} count="2" />
          <span className="text-[13px] text-muted">wrapped GNOT</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <Slot item={look("cube", "GNOT", "token", "fake/gnot", "taker")} count="2" mark="Unverified" markTone="text-alert" className="motion-safe:group-hover:animate-[pixel-shiver_420ms_steps(2,end)_2]" />
          <span className="text-[13px] text-alert">GNOT?</span>
        </div>
      </div>
      <p className="break-all font-mono text-[12px] text-muted">gno.land/r/someone/gnot.GNOT</p>
      <p className="text-[13px] font-medium text-alert">Calls itself GNOT, but it is a different token.</p>
    </Well>
  );
}

export function PriceMock() {
  return (
    <Well>
      <p className="text-muted">Their price</p>
      <div className="flex items-center gap-3">
        <Slot item={look("wrapped", "wGNOT", "token", WUGNOT_KEY, "maker")} count="2" />
        <span className="font-pixel text-[22px] text-frost">for</span>
        <Slot item={look("coin", "GNOT", "coin", "ugnot", "taker")} count="2" />
      </div>
      <span aria-hidden className={buttonClass("primary", "sm", "pointer-events-none w-fit motion-safe:transition-transform motion-safe:group-hover:translate-y-[2px]")}>
        Accept their price
      </span>
    </Well>
  );
}

export function WalkMock() {
  return (
    <Well>
      <p className="text-muted">Before the swap</p>
      <div className="flex items-center gap-3">
        <Slot
          item={look("nft", "LANTERN", "nft", `${LANTERNS}#7`, "maker", 0, "#7")}
          className="motion-safe:transition-[transform,opacity] motion-safe:duration-500 motion-safe:group-hover:-translate-y-3 motion-safe:group-hover:opacity-0"
        />
        <span className={buttonClass("secondary", "sm", "pointer-events-none w-fit motion-safe:transition-transform motion-safe:group-hover:translate-y-[2px]")} aria-hidden>
          Take back
        </span>
      </div>
      <p className="text-[13px] text-muted">Every deposit goes home to its owner.</p>
    </Well>
  );
}
