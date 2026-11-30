"use client";

import { SceneSteps, still, type SceneStep, type Shot } from "@/components/trade/scene-steps";
import { GNOT, LANTERN, MAKER, MOSS, OPEN_SEAT, READY, side, TAKER, WGNOT } from "@/components/trade/stage-demo";
import type { StageState } from "@/components/trade/stage";

// How a room works, acted out on the bridge every room shows. Joining and
// every deposit move the room to a new revision, as in the realm, so the
// sign counts them; the rest of the page states the rules in full.

const open = (version: number, left = side("left"), right = side("right")): StageState => ({ left, right, version, status: "open", expired: false });
const both = { left: MAKER, right: TAKER };
const full = (ready = false) => open(6, side("left", { items: [GNOT, LANTERN], ready }), side("right", { items: [WGNOT, MOSS] }));
const makerReady: Shot = { stage: full(true), plates: { left: READY(MAKER), right: TAKER } };

const STEPS: SceneStep[] = [
  {
    title: "Open a room",
    body: "The maker opens a room and either invites one address or leaves the seat open for whoever has the link. A room can settle for between 10 minutes and 7 days; the maker picks how long.",
    beats: still({ stage: open(1, side("left"), side("right", { present: false })), plates: { left: MAKER, right: OPEN_SEAT } }),
    flat: { maker: [], taker: [], version: 1, seatOpen: true, label: "An empty room at revision 1 with an open seat" },
  },
  {
    title: "Both sides deposit",
    body: "Each side puts in what it gives: GNOT, tokens from the GRC20 registry or NFTs from registered collections, up to eight per side. Ordinary rooms take only verified assets; an open-market room takes any registered one. Deposits sit in the realm, not with either person. Every deposit, take-back or join starts a new revision.",
    beats: [
      { value: { stage: open(2), plates: both }, hold: 700 },
      { value: { stage: open(3, side("left", { items: [GNOT] })), plates: both }, hold: 650 },
      { value: { stage: open(4, side("left", { items: [GNOT] }), side("right", { items: [WGNOT] })), plates: both }, hold: 650 },
      { value: { stage: open(5, side("left", { items: [GNOT, LANTERN] }), side("right", { items: [WGNOT] })), plates: both }, hold: 650 },
      { value: { stage: full(), plates: both }, hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, label: "Revision 6: the taker joined and each side put two items in, nobody ready" },
  },
  {
    title: "Get ready on exactly what you checked",
    body: "Ready covers exactly what is in both bags when you press it. Here the maker checked revision 6 and got ready. If the taker adds or takes anything, the room becomes revision 7 and the maker's ready mark clears, so nothing can settle on terms the maker did not see.",
    beats: still(makerReady),
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, makerLit: true, label: "Revision 6 with the maker's lamp lit" },
  },
  {
    title: "The second ready mark swaps",
    body: "When the taker gets ready on revision 6 too, the realm sends each side's deposits to the other in that same transaction, less a 0.5% fee on coins and tokens. There is no third step and nobody in between.",
    beats: [
      { value: makerReady, hold: 900 },
      {
        value: { stage: { ...open(6, side("left", { items: [GNOT, LANTERN], ready: true }), side("right", { items: [WGNOT, MOSS], ready: true })), status: "settled" }, plates: { left: READY(MAKER), right: READY(TAKER) } },
        hold: 0,
      },
    ],
    flat: { maker: ["taker", "taker"], taker: ["maker", "maker"], version: 6, makerLit: true, takerLit: true, label: "Both lamps lit on revision 6; the items have crossed sides" },
  },
  {
    title: "Or walk away",
    body: "Until the swap, either side can take a deposit back or cancel the room, which returns every deposit to its owner. Once a room expires, anyone can cancel it, and the deposits still go only to their owners.",
    beats: [
      { value: makerReady, hold: 1200 },
      { value: { stage: { ...full(), status: "cancelled" }, plates: { left: MAKER, right: { ...TAKER, note: "Cancelled" } } }, hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, dim: true, label: "A cancelled room: every item back with its owner" },
  },
];

export function HowSteps({ className }: { className?: string }) {
  return <SceneSteps steps={STEPS} level={2} className={className} />;
}
