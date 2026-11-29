"use client";

import { useEffect, useState } from "react";
import { assetLabel, assetMeta } from "@/lib/chain/assets";
import { roomsDeployed } from "@/lib/chain/config";
import { roomsApi } from "@/lib/chain/rooms";
import type { Verification } from "@/lib/chain/types";
import { when } from "@/lib/format";

/** The realm's verified list, read live: what ordinary rooms take, and why. */
export function VerifiedAssets() {
  const [list, setList] = useState<{ entries: Verification[]; now: number } | null | "error">(null);

  useEffect(() => {
    if (!roomsDeployed) return;
    const controller = new AbortController();
    roomsApi
      .verified(controller.signal)
      .then(setList)
      .catch(() => {
        if (!controller.signal.aborted) setList("error");
      });
    return () => controller.abort();
  }, []);

  if (!roomsDeployed) return <p className="text-[15px] text-muted">The rooms realm is not live on this network yet.</p>;
  if (list === "error") return <p className="text-[15px] text-muted">The list could not be read from the chain just now.</p>;
  if (list === null) return <p className="text-[15px] text-muted">Reading the list from the chain…</p>;

  return (
    <ul className="flex flex-col gap-5">
      {list.entries.map((v) => {
        const meta = assetMeta(v.kind, v.key);
        const counts = v.active || list.now >= v.since;
        return (
          <li key={`${v.kind}:${v.key}`} className="flex flex-col gap-1">
            <p className="text-[17px] font-semibold">{assetLabel(meta)}</p>
            <p className="break-all font-mono text-[13px] text-muted">{v.key}</p>
            <p className="text-[15px] text-muted">{v.reason}</p>
            {!counts && <p className="text-[13px] text-alert">Counts from {when(v.since)}, if nobody withdraws it first.</p>}
          </li>
        );
      })}
    </ul>
  );
}
