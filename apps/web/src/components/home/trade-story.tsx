"use client";

import Link from "next/link";
import { SceneSteps, still, type SceneStep } from "@/components/trade/scene-steps";
import { GNOT, LANTERN, MAKER, MOSS, OPEN_SEAT, READY, side, TAKER, WGNOT } from "@/components/trade/stage-demo";
import type { StageState } from "@/components/trade/stage";

// One trade, start to finish, on the same scene every room shows: the page
// scrolls through the steps and the bridge acts each one out. Joining and
// every deposit move the room to a new revision, as in the realm.

const open = (version: number, left = side("left"), right = side("right")): StageState => ({ left, right, version, status: "open", expired: false });
const both = { left: MAKER, right: TAKER };

const STEPS: SceneStep[] = [
  {
    title: "Open a room for two",
    body: "Invite one account, or leave the seat open and share the link. The room is a contract on Gno.land: nobody runs it for you, and nobody can bend it.",
    beats: still({ stage: open(1, side("left"), side("right", { present: false })), plates: { left: MAKER, right: OPEN_SEAT } }),
    flat: { maker: [], taker: [], version: 1, seatOpen: true, label: "An empty room at revision 1 with an open seat" },
  },
  {
    title: "Put in what you give",
    body: "GNOT, tokens and NFTs, up to eight per side. Deposits sit in the contract, not with the other person and not with us.",
    beats: [
      { value: { stage: open(2), plates: both }, hold: 650 },
      { value: { stage: open(3, side("left", { items: [GNOT] })), plates: both }, hold: 600 },
      { value: { stage: open(4, side("left", { items: [GNOT] }), side("right", { items: [WGNOT] })), plates: both }, hold: 600 },
      { value: { stage: open(5, side("left", { items: [GNOT, LANTERN] }), side("right", { items: [WGNOT] })), plates: both }, hold: 600 },
      { value: { stage: open(6, side("left", { items: [GNOT, LANTERN] }), side("right", { items: [WGNOT, MOSS] })), plates: both }, hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, label: "Both sides have put two items in: revision 6" },
  },
  {
    title: "Ready covers exactly what you see",
    body: "Press Ready and your lantern lights. It applies to the contents of both bags as they are right now, and to nothing else.",
    beats: still({ stage: open(6, side("left", { items: [GNOT, LANTERN], ready: true }), side("right", { items: [WGNOT, MOSS] })), plates: { left: READY(MAKER), right: TAKER } }),
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, makerLit: true, label: "The maker is ready on revision 6" },
  },
  {
    title: "Change anything, and Ready clears",
    body: "If the other side takes something back, the lantern goes out and the room moves to a new revision. Nothing can settle on terms you have not seen.",
    beats: still({ stage: open(7, side("left", { items: [GNOT, LANTERN] }), side("right", { items: [WGNOT], watched: true })), plates: { left: MAKER, right: { ...TAKER, note: "Took Moss back" } } }),
    flat: { maker: ["maker", "maker"], taker: ["taker"], version: 7, label: "The taker took an item back: revision 7, nobody is ready" },
  },
  {
    title: "The second Ready swaps everything",
    body: "When both lanterns are lit, everything crosses in one transaction, less 0.5% on coins and tokens. No middleman, no third step, no waiting.",
    beats: [
      { value: { stage: open(8, side("left", { items: [GNOT, LANTERN] }), side("right", { items: [WGNOT, MOSS] })), plates: both }, hold: 800 },
      { value: { stage: open(8, side("left", { items: [GNOT, LANTERN], ready: true }), side("right", { items: [WGNOT, MOSS] })), plates: { left: READY(MAKER), right: TAKER } }, hold: 1000 },
      {
        value: {
          stage: { ...open(8, side("left", { items: [GNOT, LANTERN], ready: true }), side("right", { items: [WGNOT, MOSS], ready: true })), status: "settled" },
          plates: { left: READY(MAKER), right: READY(TAKER) },
        },
        hold: 0,
      },
    ],
    flat: { maker: ["taker", "taker"], taker: ["maker", "maker"], version: 8, makerLit: true, takerLit: true, label: "Both ready on revision 8; the items have crossed" },
  },
  {
    title: "Every trade leaves a receipt",
    body: "Each room has a public page, and its settlement is a transaction anyone can open. This one happened on Onyx testnet.",
    beats: still({
      stage: { ...open(8, side("left", { items: [GNOT, LANTERN], ready: true }), side("right", { items: [WGNOT, MOSS], ready: true })), status: "settled" },
      plates: { left: READY(MAKER), right: READY(TAKER) },
    }),
    flat: { maker: ["taker", "taker"], taker: ["maker", "maker"], version: 8, makerLit: true, takerLit: true, label: "A settled room" },
    extra: <Receipt />,
  },
];

export function TradeStory() {
  return (
    <section aria-labelledby="story" className="py-16 lg:py-24">
      <div className="shell flex flex-col gap-4">
        <h2 id="story" className="font-pixel max-w-3xl text-[clamp(3rem,2.2rem+2.8vw,4.8rem)]">
          Watch a trade cross
        </h2>
        <p className="max-w-2xl text-[17px] text-muted">
          One trade from start to finish, on the same scene every room shows. Each rule is in the contract, not in a promise.{" "}
          <Link href="/how" className="text-ink underline underline-offset-4">
            All the rules
          </Link>
        </p>
      </div>
      <SceneSteps steps={STEPS} className="mt-10 lg:mt-14" />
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
        <Link href="/trade/1?replay" className="underline underline-offset-4">
          Open Room 1
        </Link>
        <a href="https://rpc.onyx.testnets.gno.land/tx?hash=0xC01FD8BA64FFB440632CF51D21736152540D5A52876BD58842765F73435A06B6" target="_blank" rel="noreferrer" className="underline underline-offset-4">
          The transaction
        </a>
      </div>
    </div>
  );
}
