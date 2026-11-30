// The goods and the traders of the walkthroughs on the start page and How it
// works: the practice venue's own GNOT, wrapped GNOT, Moss and a lantern NFT.

import { WUGNOT_KEY } from "@/lib/chain/config";
import { itemPicture } from "@/lib/chain/token-logos";
import { LANTERNS, MOSS_KEY } from "@/lib/venue/practice";
import type { StageItem, StageSide } from "./stage";
import type { Plate } from "./trade-stage";

const item = (key: string, shape: StageItem["shape"], symbol: string, kind: "coin" | "token" | "nft", denom: string, tier: StageItem["tier"], badge = ""): StageItem => ({
  key,
  shape,
  symbol,
  logo: itemPicture(kind, denom),
  tier,
  badge,
});

export const GNOT = item("coin:ugnot", "coin", "GNOT", "coin", "ugnot", 2);
export const LANTERN = item(`nft:${LANTERNS}#7`, "nft", "LANTERN", "nft", `${LANTERNS}#7`, 0, "#7");
export const WGNOT = item(`token:${WUGNOT_KEY}`, "wrapped", "wGNOT", "token", WUGNOT_KEY, 2);
export const MOSS = item(`token:${MOSS_KEY}`, "cube", "MOSS", "token", MOSS_KEY, 1);

/** The maker stands on the left, the taker on the right. */
export const side = (s: "left" | "right", over: Partial<StageSide> = {}): StageSide =>
  ({ side: s === "left" ? "maker" : "taker", present: true, ready: false, watched: false, items: [], ...over }) as StageSide;

export const MAKER: Plate = { name: "Maker", tone: "maker" };
export const TAKER: Plate = { name: "Taker", tone: "taker" };
export const OPEN_SEAT: Plate = { name: "Open seat", tone: "muted" };
export const READY = (p: Plate): Plate => ({ ...p, note: "Ready" });
