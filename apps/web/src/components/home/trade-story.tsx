"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { SceneShow, type Chapter, type Moment } from "@/components/trade/scene-show";
import { GNOT, LANTERN, MOSS, side, WGNOT } from "@/components/trade/stage-demo";
import type { StageItem, StageState } from "@/components/trade/stage";
import { isMainnet } from "@/lib/chain/config";
import type { CameraShot } from "@/components/trade/stage";

// The gnome tries to cheat, and the room answers. Each trick is acted out on
// the bridge every room shows, by the realm's own rules: a change moves the
// revision and clears Ready, a Ready names one revision, an ordinary room
// takes only verified assets, and a cancelled room returns every deposit.
// The refusals quoted are the realm's own messages.

const YOURS = [GNOT, LANTERN];
const THEIRS = [WGNOT, MOSS];
/** A token anyone could register under the name GNOT. */
const FAKE: StageItem = { key: "token:imitation", shape: "cube", symbol: "GNOT", logo: null, tier: 2, badge: "", unverified: true, slot: 2 };

interface Turn {
  version?: number;
  theirs?: StageItem[];
  mine?: boolean;
  his?: boolean;
  watched?: boolean;
  status?: StageState["status"];
  sign?: string;
  says?: string;
  myNote?: string;
  hisNote?: string;
  camera?: CameraShot;
  refused?: boolean;
}

function moment(words: string, t: Turn = {}): Moment {
  const { version = 6, theirs = THEIRS, mine = false, his = false, watched = false, status = "open", sign, says, camera = "band", refused } = t;
  return {
    words,
    camera,
    refused,
    stage: { left: side("left", { items: YOURS, ready: mine }), right: side("right", { items: theirs, ready: his, watched }), version, status, expired: false, sign },
    plates: {
      left: { name: "You", tone: "maker", note: t.myNote ?? (mine ? "Ready" : undefined) },
      right: { name: "Gnome", tone: "taker", note: t.hisNote ?? (his ? "Ready" : undefined), says },
    },
  };
}

const TRICKS: Chapter[] = [
  {
    tab: "Switch the goods",
    short: "Switch",
    body: "Ready covers one exact revision of the room. Add or take back anything and the revision moves on, so your Ready goes with it.",
    beats: [
      { value: moment("You press Ready", { mine: true, says: "Looks fair to me." }), hold: 1900 },
      { value: moment("They take the Moss back", { version: 7, theirs: [WGNOT], watched: true, camera: "theirs", says: "Just taking this one.", hisNote: "Took Moss back" }), hold: 2300 },
      { value: moment("Your Ready is gone", { version: 7, theirs: [WGNOT], camera: "yours", myNote: "Ready cleared", refused: true }), hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: ["taker"], version: 7, label: "The gnome took an item back and your Ready cleared" },
  },
  {
    tab: "Pull out late",
    short: "Pull out",
    body: "Your Ready names the revision you saw. Send it after a change and the realm answers “the room changed: review version 7 and lock again”.",
    beats: [
      { value: moment("They say they are ready", { his: true, says: "Ready! Your turn." }), hold: 1900 },
      { value: moment("Then they empty their side", { version: 7, theirs: [], watched: true, camera: "theirs", says: "Changed my mind." }), hold: 2100 },
      { value: moment("Refused", { version: 7, theirs: [], sign: "refused", myNote: "Nothing moved", refused: true }), hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: [], version: 7, label: "The gnome emptied his side; your Ready is refused and nothing moves" },
  },
  {
    tab: "Slip in a fake",
    short: "Fake",
    body: "A room checks the contract path, never the name, and an ordinary room takes only verified assets. An open-market room takes it and marks it unverified.",
    beats: [
      { value: moment("A token named GNOT", { theirs: [], camera: "theirs", says: "Here, have some GNOT." }), hold: 1500 },
      { value: moment("It is not GNOT", { theirs: [FAKE], camera: "theirs", says: "It says so on the box!" }), hold: 2300 },
      { value: moment("Refused", { theirs: [], watched: true, sign: "refused", camera: "theirs", says: "Worth a try.", refused: true }), hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: [], version: 6, label: "A token imitating GNOT is refused by an ordinary room" },
  },
  {
    tab: "Grab and run",
    short: "Grab",
    body: "There is no sending first. Both deposits sit in the realm, and cancelling returns each one to whoever put it in. Not even the admin can move yours.",
    beats: [
      { value: moment("They want yours first", { says: "You send, I follow." }), hold: 1900 },
      { value: moment("They cancel the room", { says: "Then I am off!" }), hold: 1500 },
      { value: moment("Everything went home", { status: "cancelled", hisNote: "Cancelled" }), hold: 0 },
    ],
    flat: { maker: ["maker", "maker"], taker: ["taker", "taker"], version: 6, dim: true, label: "A cancelled room: every item back with its owner" },
  },
  {
    tab: "Trade fairly",
    short: "Trade",
    body: (
      <>
        Two Ready marks on one revision, and one transaction moves everything across, less 0.5% on coins and tokens.{" "}
        {isMainnet ? (
          // The one settled room is on the testnet; mainnet rooms start from zero.
          <a
            href="https://onyx.testnets.gno.land/r/nym-tradewindow001/rooms:room/1"
            target="_blank"
            rel="noreferrer"
            className="pointer-events-auto text-ink underline underline-offset-4"
          >
            See a settled room on the Onyx testnet
          </a>
        ) : (
          <Link href="/trade/1?replay" className="pointer-events-auto text-ink underline underline-offset-4">
            Watch Room 1, settled on Onyx testnet
          </Link>
        )}
      </>
    ),
    beats: [
      { value: moment("You press Ready", { mine: true }), hold: 1300 },
      { value: moment("They press Ready", { mine: true, his: true, says: "Fine. A fair trade." }), hold: 700 },
      { value: moment("Both, at once", { mine: true, his: true, status: "settled", camera: "cross", myNote: "Received", hisNote: "Received" }), hold: 0 },
    ],
    flat: { maker: ["taker", "taker"], taker: ["maker", "maker"], version: 6, makerLit: true, takerLit: true, label: "Both ready; the items have crossed" },
  },
];

export function TradeStory({ first = false, extra }: { first?: boolean; /** Something under the title, such as a switch. */ extra?: ReactNode }) {
  return (
    <section aria-labelledby="story">
      <SceneShow
        first={first}
        picker="Tricks the gnome tries"
        chapters={TRICKS}
        head={
          <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <h2 id="story" className="font-pixel text-shadow-scene text-[clamp(3.2rem,1.4rem+7vw,8.5rem)] leading-[0.9]!">
              Try to cheat it
            </h2>
            {extra}
            <p className="text-shadow-scene max-w-[26rem] text-pretty text-[15px] text-frost max-lg:hidden sm:text-[17px] lg:pb-3">
              Pick a trick and watch the room answer. A practice scene, played by the contract&apos;s own rules.{" "}
              <Link href="/how" className="pointer-events-auto whitespace-nowrap text-ink underline underline-offset-4">
                All the rules
              </Link>
            </p>
          </div>
        }
      />
    </section>
  );
}
