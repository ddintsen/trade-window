import type { Metadata } from "next";
import { Suspense } from "react";
import { InvitedLobby } from "@/components/lobby/invited-lobby";
import { Lobby } from "@/components/lobby/lobby";

export const metadata: Metadata = {
  title: "Rooms",
  description: "Open a two-party trade room on Gno.land, or go back to the rooms you opened and joined.",
};

export default function TradePage() {
  return (
    <Suspense fallback={<Lobby kind="testnet" />}>
      <InvitedLobby />
    </Suspense>
  );
}
