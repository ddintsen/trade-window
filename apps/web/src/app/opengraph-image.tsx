import { socialCard } from "@/lib/social-card";

export const alt = "Trade Window: both or nothing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function Image() {
  return socialCard();
}
