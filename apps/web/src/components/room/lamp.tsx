import { GLASS } from "@/components/brand/mark";
import { cx } from "@/lib/cx";

/**
 * A lock lamp: one glass cube in the side's colour. Lit when that side has
 * locked the current version, dark otherwise. State is also given in text.
 */
export function Lamp({ side, lit, className }: { side: "maker" | "taker"; lit: boolean; className?: string }) {
  const glass = GLASS[side];
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cx("h-7 w-7 shrink-0", className)}>
      <path
        d="M7 3h10v2h2v2h2v10h-2v2h-2v2H7v-2H5v-2H3V7h2V5h2z"
        fill={lit ? glass.rim : "#313b37"}
        style={{ transition: "fill 400ms var(--ease-out-soft)" }}
      />
      <path
        d="M9.5 7.5h5v2h2v5h-2v2h-5v-2h-2v-5h2z"
        fill={lit ? glass.core : "#171d1b"}
        style={{ transition: "fill 400ms var(--ease-out-soft)" }}
      />
    </svg>
  );
}
