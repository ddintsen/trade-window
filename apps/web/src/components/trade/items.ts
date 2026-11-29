import type { ItemShape } from "@/components/three/item-mesh";
import { amountTier, assetLabel, assetMeta, compactUnits, formatUnits, type AssetMeta } from "@/lib/chain/assets";
import { WUGNOT_KEY } from "@/lib/chain/config";
import { itemPicture } from "@/lib/chain/token-logos";
import type { Asset, TokenInfo } from "@/lib/chain/types";
import { classOf, type VerifiedList } from "@/lib/chain/verified";
import { when } from "@/lib/format";

export const SLOTS = 8; // the realm's MaxAssetsPerSide

export function keyOf(a: Pick<Asset, "kind" | "denom">): string {
  return `${a.kind}:${a.denom}`;
}

/** A native coin is a coin, wrapped GNOT a coin sealed in a cube, any other token a cube, an NFT a framed piece on a stand. */
export function itemShape(a: Pick<Asset, "kind" | "denom">): ItemShape {
  if (a.kind === "coin") return "coin";
  if (a.kind === "nft") return "nft";
  return a.denom === WUGNOT_KEY ? "wrapped" : "cube";
}

/**
 * Everything a picture of an item needs: its shape, the word or picture on
 * it, how big its pile is, and for an NFT its number.
 */
export function itemLook(a: Pick<Asset, "kind" | "denom"> & { amount: string | bigint }, meta: AssetMeta) {
  const nft = a.kind === "nft";
  return {
    shape: itemShape(a),
    symbol: glyphSymbol(meta),
    logo: itemPicture(a.kind, a.denom),
    tier: nft ? 0 : amountTier(a.amount, meta.decimals),
    badge: nft ? `#${meta.tokenId}` : "",
  };
}

/** The short name printed on an item's glass. */
export function glyphSymbol(meta: AssetMeta): string {
  if (meta.denom === WUGNOT_KEY) return "wGNOT";
  return meta.symbol;
}

/**
 * Tokens that call themselves GNOT but are not the coin or wrapped GNOT are
 * the classic swap scam; say so wherever such an item appears.
 */
export function looksLikeGnot(a: Pick<Asset, "kind" | "denom">, meta: AssetMeta): string | null {
  if (a.kind !== "token" || a.denom === WUGNOT_KEY) return null;
  return /^w?gnot$/i.test(meta.symbol.trim()) || /gnot/i.test(meta.name)
    ? "Calls itself GNOT, but it is a different token."
    : null;
}

/** Name text as a person reads it: no case, spaces or punctuation, and 0 read as O. */
export function foldName(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "").replace(/0/g, "o");
}

/**
 * An unverified token whose name or symbol reads like a verified asset's:
 * the classic fake. GNOT is checked first, then every entry on the list.
 */
export function looksLikeVerified(a: Pick<Asset, "kind" | "denom">, meta: AssetMeta, list: VerifiedList | null, tokens?: Map<string, TokenInfo>): string | null {
  const gnot = looksLikeGnot(a, meta);
  if (gnot) return gnot;
  if (a.kind !== "token" || !list || list.active.has(classOf(a.kind, a.denom))) return null;
  const mine = [foldName(meta.symbol), foldName(meta.name)].filter((s) => s.length >= 2);
  for (const cls of [...list.active, ...list.pending.keys()]) {
    const at = cls.indexOf(":");
    const kind = cls.slice(0, at);
    const key = cls.slice(at + 1);
    if ((kind !== "token" && kind !== "coin") || key === a.denom) continue;
    const theirs = assetMeta(kind, key, tokens);
    const names = [foldName(theirs.symbol), foldName(theirs.name), foldName(assetLabel(theirs))].filter((s) => s.length >= 2);
    if (mine.some((m) => names.includes(m))) return `Looks like ${assetLabel(theirs)}, but it is a different token.`;
  }
  return null;
}

type Amounted = Pick<Asset, "kind" | "denom"> & { amount: string | bigint };

/** What a slot shows in its corner: a short stack count, or an NFT's number. */
export function slotCount(a: Amounted, meta: AssetMeta): string {
  return a.kind === "nft" ? `#${meta.tokenId}` : compactUnits(a.amount, meta.decimals);
}

/** The item in words, exact: "500,000 MOSS", or "Gnome hats #12" for an NFT. */
export function itemName(a: Amounted, meta: AssetMeta): string {
  return a.kind === "nft" ? assetLabel(meta) : `${formatUnits(a.amount, meta.decimals)} ${assetLabel(meta)}`;
}

/** Where an item stands with the realm's verified list, in words. */
export interface Trust {
  verified: boolean;
  /** One line for a tooltip or a list: why it is verified, or why that matters. */
  line: string;
}

export function trustOf(a: Pick<Asset, "kind" | "denom">, list: VerifiedList | null): Trust | null {
  if (!list) return null;
  const cls = classOf(a.kind, a.denom);
  if (list.active.has(cls)) return { verified: true, line: `Verified. ${list.reasons.get(cls) ?? ""}`.trim() };
  const pending = list.pending.get(cls);
  if (pending) return { verified: false, line: `Not verified yet: it counts from ${when(pending.since)}, if nobody withdraws it.` };
  return { verified: false, line: "Not verified. Anyone can register a token or NFT under any name: check the full path." };
}
