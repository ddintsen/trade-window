import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { handjet, instrumentSans } from "@/lib/og-fonts";

export const SOCIAL_SIZE = { width: 1200, height: 630 };

/** The first screen as a card: the headline over the bridge, drawn by the site's own scene. */
export async function socialCard() {
  const [display, body, bridge] = await Promise.all([
    handjet(600),
    instrumentSans(400, 100),
    readFile(join(process.cwd(), "public/scenes/social-bridge.jpg")),
  ]);
  const fonts = [
    ...(display ? [{ name: "Display", data: display, weight: 600 as const, style: "normal" as const }] : []),
    ...(body ? [{ name: "Body", data: body, weight: 400 as const, style: "normal" as const }] : []),
  ];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0B0E0D", color: "#E8EEEB" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- an image inside a generated image */}
        <img src={`data:image/jpeg;base64,${bridge.toString("base64")}`} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 330, display: "flex", backgroundImage: "linear-gradient(180deg, #0B0E0D 12%, rgba(11,14,13,0.72) 55%, rgba(11,14,13,0) 100%)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, width: 1200, height: 150, display: "flex", backgroundImage: "linear-gradient(0deg, rgba(11,14,13,0.96) 12%, rgba(11,14,13,0) 100%)" }} />
        <div style={{ position: "absolute", top: 26, left: 60, display: "flex", fontFamily: "Display", fontSize: display ? 206 : 120, lineHeight: 1, whiteSpace: "nowrap" }}>Both or nothing</div>
        <div style={{ position: "absolute", bottom: 40, left: 66, display: "flex", fontFamily: "Body", fontSize: 28, color: "#CDD6D2" }}>Trade Window, a trade room for two on gno.land</div>
      </div>
    ),
    { ...SOCIAL_SIZE, fonts },
  );
}
