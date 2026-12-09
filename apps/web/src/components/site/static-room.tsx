"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { TradeWindow } from "@/components/trade/trade-window";
import { parseRoomId } from "@/lib/route";
import { BASE_PATH } from "@/lib/site";

// A host without a server answers a room page it has no file for with the
// "not found" page. A room opened after the site was built is such a page, so
// that page reads the address and shows the room.

const never = () => () => {};

function address(): string {
  return window.location.pathname.slice(BASE_PATH.length);
}

export function StaticRoom({ children }: { children: ReactNode }) {
  // Null while the page is the written file: neither answer is shown early.
  const path = useSyncExternalStore(never, address, () => null);
  if (path === null) return null;
  const found = /^\/(trade|practice)\/([^/]+)\/?$/.exec(path);
  const id = found ? parseRoomId(found[2]) : null;
  if (!found || id === null) return children;
  return <TradeWindow kind={found[1] === "practice" ? "practice" : "testnet"} id={id} />;
}
