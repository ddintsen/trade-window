import { Lost } from "@/components/site/lost";
import { StaticRoom } from "@/components/site/static-room";
import { STATIC_SITE } from "@/lib/site";

export default function NotFound() {
  if (!STATIC_SITE) return <Lost />;
  return (
    <StaticRoom>
      <Lost />
    </StaticRoom>
  );
}
