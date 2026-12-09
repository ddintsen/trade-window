import type { MetadataRoute } from "next";
import { asset } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Trade Window",
    short_name: "Trade Window",
    description: "A trade room for two on Gno.land: swap GNOT, tokens and NFTs without sending first. Change one item and every approval resets; the second matching approval swaps it all in one transaction.",
    start_url: asset("/"),
    display: "standalone",
    background_color: "#0b0e0d",
    theme_color: "#0b0e0d",
    icons: [
      { src: asset("/icon.svg"), sizes: "any", type: "image/svg+xml" },
      { src: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: asset("/icons/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
