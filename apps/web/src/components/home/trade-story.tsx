"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PaneDiagram, type DiagramState } from "@/components/brand/pane-diagram";
import { Lamp } from "@/components/room/lamp";
import { TradeStage, type Plate } from "@/components/trade/trade-stage";
import type { StageItem, StageSide, StageState } from "@/components/trade/stage";
import { WUGNOT_KEY } from "@/lib/chain/config";
import { itemPicture } from "@/lib/chain/token-logos";
import { cx } from "@/lib/cx";
import { LANTERNS, MOSS_KEY } from "@/lib/venue/practice";

// One trade, start to finish, on the same scene every room shows: the page
// scrolls through the steps and the bridge plays each one. Without a
// graphics card each step shows the flat diagram from How it works instead.

const item = (key: string, shape: StageItem["shape"], symbol: string, kind: "coin" | "token" | "nft", denom: string, tier: StageItem["tier"], badge = ""): StageItem => ({
  key,
  shape,
  symbol,
  logo: itemPicture(kind, denom),
  tier,
  badge,
});
const GNOT = item("coin:ugnot", "coin", "GNOT", "coin", "ugnot", 2);
const LANTERN = item(`nft:${LANTERNS}#7`, "nft", "LANTERN", "nft", `${LANTERNS}#7`, 0, "#7");
const WGNOT = item(`token:${WUGNOT_KEY}`, "wrapped", "wGNOT", "token", WUGNOT_KEY, 2);
const MOSS = item(`token:${MOSS_KEY}`, "cube", "MOSS", "token", MOSS_KEY, 1);

const side = (s: "left" | "right", over: Partial<StageSide> = {}): StageSide => ({ side: s === "left" ? "maker" : "taker", present: true, ready: false, watched: false, items: [], ...over }) as StageSide;

interface Step {
  title: string;
  body: string;
  stage: StageState;
  plates: { left: Plate; right: Plate };
  flat: DiagramState;
  receipt?: boolean;
}

const MAKER: Plate = { name: "Maker", tone: "maker" };
const TAKER: Plate = { name: "Taker", tone: "taker" };

const STEPS: Step[] = [
  {
    title: "Open a room for two",
    body: "Invite one account, or leave the seat open and share the link. The room is a contract on Gno.land: nobody runs it for you, and nobody can bend it.",
    stage: { left: side("left"), right: side("right", { present: false }), version: 1, status: "open", expired: false },
    plates: { left: MAKER, right: { name: "Open seat", tone: "muted" } },
    flat: { maker: [], taker: [], version: 1, seatOpen: true, label: "An empty room at revision 1 with an open seat" },
  },
  {
    title: "Put in what you give",
    body: "GNOT, tokens and NFTs, up to eight per side. Deposits sit in the contract, not with the other person and not with us.",
    stage: { left: side("left", { items: [GNOT, LANTERN] }), right: side("right", { items: [WGNOT, MOSS] }), version: 5, status: "open", expired: false },
    plates: { left: MAKER, right: TAKER },
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 5, label: "Both sides have put two items in" },
  },
  {
    title: "Ready covers exactly what you see",
    body: "Press Ready and your lantern lights. It applies to the contents of both bags as they are right now, and to nothing else.",
    stage: { left: side("left", { items: [GNOT, LANTERN], ready: true }), right: side("right", { items: [WGNOT, MOSS] }), version: 5, status: "open", expired: false },
    plates: { left: { ...MAKER, note: "Ready" }, right: TAKER },
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 5, makerLit: true, label: "The maker is ready on revision 5" },
  },
  {
    title: "Change anything, and Ready clears",
    body: "If the other side takes something back, the lantern goes out and the room moves to a new revision. Nothing can settle on terms you have not seen.",
    stage: { left: side("left", { items: [GNOT, LANTERN] }), right: side("right", { items: [WGNOT], watched: true }), version: 6, status: "open", expired: false },
    plates: { left: MAKER, right: { ...TAKER, note: "Took Moss back" } },
    flat: { maker: ["maker", "maker"], taker: ["taker"], version: 6, label: "The taker took an item back: revision 6, nobody is ready" },
  },
  {
    title: "The second Ready swaps everything",
    body: "When both lanterns are lit, everything crosses in one transaction, less 0.5% on coins and tokens. No middleman, no third step, no waiting.",
    stage: { left: side("left", { items: [GNOT, LANTERN], ready: true }), right: side("right", { items: [WGNOT, MOSS], ready: true }), version: 7, status: "settled", expired: false },
    plates: { left: { ...MAKER, note: "Ready" }, right: { ...TAKER, note: "Ready" } },
    flat: { maker: ["taker", "taker"], taker: ["maker", "maker"], version: 7, makerLit: true, takerLit: true, label: "Both ready on revision 7; the items have crossed" },
  },
  {
    title: "Every trade leaves a receipt",
    body: "Each room has a public page, and its settlement is a transaction anyone can open. This one happened on Onyx testnet.",
    stage: { left: side("left", { items: [GNOT, LANTERN], ready: true }), right: side("right", { items: [WGNOT, MOSS], ready: true }), version: 7, status: "settled", expired: false },
    plates: { left: { ...MAKER, note: "Ready" }, right: { ...TAKER, note: "Ready" } },
    flat: { maker: ["taker", "taker"], taker: ["maker", "maker"], version: 7, makerLit: true, takerLit: true, label: "A settled room" },
    receipt: true,
  },
];

export function TradeStory() {
  const [active, setActive] = useState(0);
  const [flat, setFlat] = useState(false);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // The step crossing the middle of the screen is the one the scene plays.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const el of steps.current) if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = STEPS[active];
  return (
    <section aria-labelledby="story" className="shell py-16 lg:py-24">
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 id="story" className="font-pixel text-[clamp(3rem,2.2rem+2.8vw,4.8rem)]">
          Watch a trade cross
        </h2>
        <p className="max-w-2xl text-[17px] text-muted">
          One trade from start to finish, on the same scene every room shows. Each rule is in the contract, not in a promise.{" "}
          <Link href="/how" className="text-ink underline underline-offset-4">
            All the rules
          </Link>
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
        {!flat && (
          <div className="sticky top-16 z-10 -mx-4 h-[42vh] min-h-[16rem] sm:mx-0 lg:top-[max(6rem,calc(50dvh-18rem))] lg:h-[min(36rem,calc(100dvh-9rem))]">
            <TradeStage
              state={step.stage}
              plates={step.plates}
              label={step.flat.label}
              overlap={{ top: 0, bottom: 0 }}
              className="notch notch-lg h-full w-full bg-[#0b0e0d]"
              onUnavailable={() => setFlat(true)}
            />
            {/* The trade bar's state, as a game HUD over the scene: the revision and both lamps. */}
            <div aria-hidden className="pointer-events-none absolute left-3 top-3 flex items-center gap-2.5 notch bg-ground/85 px-3 py-1.5 sm:left-4 sm:top-4">
              <span key={step.stage.version} className="figure-in font-pixel text-[20px] text-frost">
                Revision {step.stage.version}
              </span>
              <Lamp side="maker" lit={step.stage.left.ready} className="h-5 w-5" />
              <Lamp side="taker" lit={step.stage.right.ready} className="h-5 w-5" />
            </div>
          </div>
        )}
        <ol className={cx("flex flex-col gap-6", flat && "lg:col-span-2 lg:grid lg:grid-cols-2")}>
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              ref={(el) => {
                steps.current[i] = el;
              }}
              data-step={i}
              className={cx("flex flex-col justify-center", !flat && "min-h-[58vh] lg:min-h-[72vh]")}
            >
              <div className={cx("flex flex-col gap-3 notch notch-lg slab bg-surface p-6 transition-opacity duration-300 sm:p-8", !flat && i !== active && "lg:opacity-55")}>
                <h3 className="font-pixel text-[2.3rem] leading-none">{s.title}</h3>
                <p className="text-[17px] text-muted">{s.body}</p>
                {flat && <PaneDiagram state={s.flat} className="mt-2 w-full max-w-[30rem]" />}
                {s.receipt && <Receipt />}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Room 1 on Onyx: a real settlement, read from the chain on 26 November 2026. */
function Receipt() {
  return (
    <div className="notch well mt-2 flex flex-col gap-1 p-4 text-[15px]">
      <p>Room 1 settled in block 1,435,335.</p>
      <p className="text-muted">The taker received 1.0945 GNOT and the maker 1.99 wrapped GNOT, after the fee.</p>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-semibold">
        <Link href="/trade/1" className="underline underline-offset-4">
          Open Room 1
        </Link>
        <a href="https://rpc.onyx.testnets.gno.land/tx?hash=0xC01FD8BA64FFB440632CF51D21736152540D5A52876BD58842765F73435A06B6" target="_blank" rel="noreferrer" className="underline underline-offset-4">
          The transaction
        </a>
      </div>
    </div>
  );
}
