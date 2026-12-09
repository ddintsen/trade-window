import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { STATIC_SITE } from "@/lib/site";

const never = () => () => {};

/**
 * The page's path, for marking where you are. In the static build one file can
 * stand in for a path it was not written for (the 404 page for a later room),
 * so the first paint names no path and the real one follows at once.
 */
export function useSitePath(): string {
  const path = usePathname() ?? "/";
  const live = useSyncExternalStore(never, () => true, () => false);
  return STATIC_SITE && !live ? "" : path;
}
