"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/brand/wordmark";
import { WalletButton } from "@/components/wallet/wallet-button";
import { boardDeployed, network, roomsDeployed } from "@/lib/chain/config";
import { cx } from "@/lib/cx";

// Until a realm is live there is nothing to sign, so the wallet and the
// network it would sign on stay out of the way.
const onChain = roomsDeployed || boardDeployed;

const NAV = [
  { href: "/trade", label: "Rooms", match: ["/trade", "/practice"] },
  { href: "/board", label: "Board", match: ["/board"] },
  { href: "/how", label: "How it works", match: ["/how", "/contract"] },
];

function NavLinks() {
  const path = usePathname() ?? "/";
  return (
    <>
      {NAV.map((item) => {
        const active = item.match.some((m) => path === m || path.startsWith(`${m}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "relative notch transition-colors duration-150",
              "font-pixel",
              "px-1 py-2 text-[23px]",
              active ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {item.label}
            {active && <span aria-hidden className="absolute inset-x-1 -bottom-0.5 h-[3px] bg-act" />}
          </Link>
        );
      })}
    </>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 bg-ground/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="shell flex h-14 items-center justify-between gap-3 lg:grid lg:h-16 lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          <NavLinks />
        </nav>
        <div className="lg:justify-self-center">
          <Wordmark />
        </div>
        {onChain && (
          <div className="flex items-center justify-end gap-3 lg:gap-4">
            <span className="text-[13px] text-muted max-[359px]:hidden lg:text-sm" title={`Chain id ${network.chainId}`}>
              {network.name}
            </span>
            <div className="max-lg:hidden">
              <WalletButton />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
