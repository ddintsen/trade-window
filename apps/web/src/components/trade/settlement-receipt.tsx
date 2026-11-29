"use client";

import { useEffect, useState } from "react";
import { assetLabel, assetMeta, formatUnits } from "@/lib/chain/assets";
import { feePercent, feeSplit } from "@/lib/chain/fee";
import { findSettlement, type SettlementReceipt } from "@/lib/chain/settlement";
import type { Asset, Room, TokenInfo } from "@/lib/chain/types";
import { when } from "@/lib/format";

/** "1.0945 GNOT and the Lantern #7": what arrives, after the fee. */
export function receivedText(assets: Asset[], bps: number, tokens?: Map<string, TokenInfo>): string {
  if (assets.length === 0) return "nothing";
  const parts = assets.map((a) => {
    const meta = assetMeta(a.kind, a.denom, tokens);
    if (a.kind === "nft") return assetLabel(meta);
    return `${formatUnits(feeSplit(a, bps).net, meta.decimals)} ${assetLabel(meta)}`;
  });
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/**
 * A settled room's proof: who received what, after the fee, and the
 * transaction that moved it. Amounts come from the realm's last state; the
 * transaction comes from the network's indexer.
 */
export function SettlementReceiptPanel({ room, tokens, nameOf, className }: {
  room: Room;
  tokens?: Map<string, TokenInfo>;
  nameOf: (side: "maker" | "taker") => string;
  className?: string;
}) {
  const [receipt, setReceipt] = useState<SettlementReceipt | null | undefined>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    findSettlement(room.id, room.version, fetch, controller.signal)
      .then((found) => setReceipt(found))
      .catch(() => {
        if (!controller.signal.aborted) setReceipt(null);
      });
    return () => controller.abort();
  }, [room.id, room.version]);

  const charged = [...room.maker.assets, ...room.taker.assets].some((a) => a.kind !== "nft") && room.feeBps > 0;
  const line = (side: "maker" | "taker", from: Asset[]) => (
    <li>
      <span className="text-muted">{nameOf(side)} received</span> <span className="tabular font-semibold">{receivedText(from, room.feeBps, tokens)}</span>
    </li>
  );

  return (
    <section aria-label="Settlement" className={className}>
      <div className="flex flex-col gap-3">
        <p className="text-[15px]">
          {receipt ? (
            <>
              Settled in block <span className="tabular">{receipt.height.toLocaleString("en-US")}</span>
              {receipt.time ? <>, {when(receipt.time)}</> : null}.
            </>
          ) : (
            <>Settled on chain in one transaction, on revision {room.version}.</>
          )}
        </p>
        <ul className="flex flex-col gap-1 text-[15px]">
          {line("taker", room.maker.assets)}
          {line("maker", room.taker.assets)}
        </ul>
        {charged && <p className="text-[13px] text-muted">After the {feePercent(room.feeBps)} service fee on each coin and token. NFTs cross free.</p>}
        {receipt && (
          <a className="inline-flex w-fit items-center gap-1.5 text-[15px] font-semibold underline underline-offset-4" href={receipt.url} target="_blank" rel="noreferrer">
            View the transaction
            <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5.5 10.5 10.5 5.5M6.5 5.5h4v4" />
            </svg>
          </a>
        )}
      </div>
    </section>
  );
}
