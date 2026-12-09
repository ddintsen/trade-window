import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TradeWindow } from "@/components/trade/trade-window";
import { parseRoomId } from "@/lib/route";
import { staticRooms } from "@/lib/site";

export function generateStaticParams() {
  return staticRooms(100);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `Room ${id}`, robots: { index: false } };
}

export default async function TradeRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const id = parseRoomId((await params).id);
  if (id === null) notFound();
  return <TradeWindow kind="testnet" id={id} />;
}
