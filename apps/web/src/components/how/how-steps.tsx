"use client";

import type { ReactNode } from "react";
import { SceneShow, type Chapter, type Moment, type Shot } from "@/components/trade/scene-show";
import { GNOT, LANTERN, MAKER, MOSS, OPEN_SEAT, READY, side, TAKER, WGNOT } from "@/components/trade/stage-demo";
import type { CameraShot, StageState } from "@/components/trade/stage";

// How a room works, acted out on the bridge every room shows. Joining and
// every deposit move the room to a new revision, as in the realm, so the
// sign counts them; the rest of the page states the rules in full.

const open = (version: number, left = side("left"), right = side("right")): StageState => ({ left, right, version, status: "open", expired: false });
const both = { left: MAKER, right: TAKER };
const full = (ready = false) => open(6, side("left", { items: [GNOT, LANTERN], ready }), side("right", { items: [WGNOT, MOSS] }));
const makerReady: Shot = { stage: full(true), plates: { left: READY(MAKER), right: TAKER } };
const at = (camera: CameraShot, words: string, shot: Shot): Moment => ({ ...shot, camera, words });

const CHAPTERS: Chapter[] = [
  {
    tab: "Open",
    short: "Open",
    body: "The maker opens a room and invites one address, or leaves the seat open for whoever has the link. It can settle for 10 minutes to 7 days; the maker picks.",
    beats: [{ value: at("far", "Open a room", { stage: open(1, side("left"), side("right", { present: false })), plates: { left: MAKER, right: OPEN_SEAT } }), hold: 0 }],
    flat: { maker: [], taker: [], version: 1, seatOpen: true, label: "An empty room at revision 1 with an open seat" },
  },
  {
    tab: "Deposit",
    short: "Deposit",
    body: "GNOT, tokens and NFTs, up to eight per side, held by the realm and not by either person. Every deposit, take-back or join starts a new revision.",
    beats: [
      { value: at("band", "Both sides deposit", { stage: open(2), plates: both }), hold: 700 },
      { value: at("band", "Both sides deposit", { stage: open(3, side("left", { items: [GNOT] })), plates: both }), hold: 650 },
      { value: at("band", "Both sides deposit", { stage: open(4, side("left", { items: [GNOT] }), side("right", { items: [WGNOT] })), plates: both }), hold: 650 },
      { value: at("band", "Both sides deposit", { stage: open(5, side("left", { items: [GNOT, LANTERN] }), side("right", { items: [WGNOT] })), plates: both }), hold: 650 },
      { value: at("band", "Both sides deposit", { stage: full(), plates: both }), hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, label: "Revision 6: the taker joined and each side put two items in, nobody ready" },
  },
  {
    tab: "Ready",
    short: "Ready",
    body: "Ready covers exactly what is in both bags when you press it. If anything is added or taken after, the room becomes revision 7 and your mark clears.",
    beats: [{ value: at("yours", "Ready on what you checked", makerReady), hold: 0 }],
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, makerLit: true, label: "Revision 6 with the maker's lamp lit" },
  },
  {
    tab: "Swap",
    short: "Swap",
    body: "When the other side gets ready on the same revision, the realm sends each side's deposits across in that transaction, less 0.5% on coins and tokens.",
    beats: [
      { value: at("band", "Second Ready swaps", makerReady), hold: 1200 },
      {
        value: at("cross", "Second Ready swaps", {
          stage: { ...open(6, side("left", { items: [GNOT, LANTERN], ready: true }), side("right", { items: [WGNOT, MOSS], ready: true })), status: "settled" },
          plates: { left: READY(MAKER), right: READY(TAKER) },
        }),
        hold: 0,
      },
    ],
    flat: { maker: ["taker", "taker"], taker: ["maker", "maker"], version: 6, makerLit: true, takerLit: true, label: "Both lamps lit on revision 6; the items have crossed sides" },
  },
  {
    tab: "Walk away",
    short: "Leave",
    body: "Until the swap either side can take a deposit back or cancel, which returns every deposit to its owner. After a room expires anyone can cancel it.",
    beats: [
      { value: at("lamps", "Or walk away", makerReady), hold: 1300 },
      { value: at("lamps", "Or walk away", { stage: { ...full(), status: "cancelled" }, plates: { left: MAKER, right: { ...TAKER, note: "Cancelled" } } }), hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, dim: true, label: "A cancelled room: every item back with its owner" },
  },
];

export function HowSteps({ head }: { head: ReactNode }) {
  return <SceneShow first picker="Steps of a trade" chapters={CHAPTERS} head={head} />;
}
