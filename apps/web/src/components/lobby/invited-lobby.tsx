"use client";

import { useSearchParams } from "next/navigation";
import { Lobby } from "./lobby";

/** The board links here with ?with=<owner> to invite that account; the browser reads it, so no server has to. */
export function InvitedLobby() {
  const invite = (useSearchParams().get("with") ?? "").slice(0, 64);
  return <Lobby key={invite} kind="testnet" invite={invite} />;
}
