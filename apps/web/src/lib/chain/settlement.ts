// Where a settled room's transaction is. The rooms realm keeps no transaction
// hashes, so the window asks the network's public indexer for the transaction
// whose Settled event names this room and version, then links its receipt.

import { network, realms } from "./config";

export interface SettlementReceipt {
  /** Upper-case hex, as the RPC's tx endpoint takes it. */
  hash: string;
  height: number;
  /** Unix seconds of block time; null when the indexer does not say. */
  time: number | null;
  /** The receipt on the network's RPC. */
  url: string;
}

const INDEXERS: Record<string, string> = {
  "onyx-1": "https://indexer.onyx.testnets.gno.land/graphql/query",
  "gnoland-1": "https://indexer.gno.land/graphql/query",
};

export const indexerUrl = INDEXERS[network.chainId] ?? "";

const SETTLED = `query Settled($filter: FilterTransaction!) {
  getTransactions(where: $filter) {
    hash block_height success
    response { events { __typename ... on GnoEvent { type pkg_path attrs { key value } } } }
  }
}`;

type Attr = { key?: string; value?: string };
type RawTx = {
  hash?: unknown;
  block_height?: unknown;
  success?: unknown;
  response?: { events?: { __typename?: string; type?: string; pkg_path?: string; attrs?: Attr[] }[] };
};

/** The indexer returns hashes in base64; the RPC takes hex. */
export function hexHash(base64: string): string | null {
  if (!/^[A-Za-z0-9+/]{43}=$/.test(base64)) return null;
  const bytes = atob(base64);
  let hex = "";
  for (let i = 0; i < bytes.length; i++) hex += bytes.charCodeAt(i).toString(16).padStart(2, "0");
  return hex.toUpperCase();
}

/** The successful transaction whose Settled event names exactly this room and version. */
export function pickSettlement(transactions: unknown, roomsPath: string, roomId: number, version: number): { hash: string; height: number } | null {
  if (!Array.isArray(transactions)) return null;
  for (const tx of transactions as RawTx[]) {
    if (tx?.success !== true || typeof tx.hash !== "string" || typeof tx.block_height !== "number") continue;
    const settled = (tx.response?.events ?? []).some((e) => {
      if (e?.__typename !== "GnoEvent" || e.type !== "Settled" || e.pkg_path !== roomsPath) return false;
      const attrs = new Map((e.attrs ?? []).map((a) => [a.key, a.value]));
      return attrs.get("id") === String(roomId) && attrs.get("version") === String(version);
    });
    const hash = settled ? hexHash(tx.hash) : null;
    if (hash) return { hash, height: tx.block_height };
  }
  return null;
}

export function receiptUrl(hash: string): string {
  return `${network.rpcUrl.replace(/:443$/, "")}/tx?hash=0x${hash}`;
}

async function query(url: string, body: unknown, fetcher: typeof fetch, signal?: AbortSignal): Promise<unknown> {
  const response = await fetcher(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
  if (!response.ok) throw new Error(`Indexer answered ${response.status}`);
  const json = (await response.json()) as { data?: unknown; errors?: unknown[] };
  if (json.errors?.length) throw new Error("Indexer error");
  return json.data;
}

/** The settlement transaction of a room, or null when the indexer has not seen it (or there is none). */
export async function findSettlement(roomId: number, version: number, fetcher: typeof fetch = fetch, signal?: AbortSignal): Promise<SettlementReceipt | null> {
  if (!indexerUrl || !realms.rooms) return null;
  const filter = {
    success: { eq: true },
    response: { events: { GnoEvent: { type: { eq: "Settled" }, pkg_path: { eq: realms.rooms }, attrs: { key: { eq: "id" }, value: { eq: String(roomId) } } } } },
  };
  const data = (await query(indexerUrl, { query: SETTLED, variables: { filter } }, fetcher, signal)) as { getTransactions?: unknown };
  const found = pickSettlement(data?.getTransactions, realms.rooms, roomId, version);
  if (!found) return null;
  let time: number | null = null;
  try {
    const blocks = (await query(indexerUrl, { query: `{ getBlocks(where: { height: { eq: ${found.height} } }) { height time } }` }, fetcher, signal)) as {
      getBlocks?: { height?: number; time?: string }[];
    };
    const at = Date.parse(blocks?.getBlocks?.find((b) => b.height === found.height)?.time ?? "");
    if (Number.isFinite(at)) time = Math.floor(at / 1000);
  } catch {
    // The block time is a detail; the receipt stands without it.
  }
  return { ...found, time, url: receiptUrl(found.hash) };
}
