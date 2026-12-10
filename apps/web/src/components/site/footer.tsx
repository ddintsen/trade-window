import { ENTRY_URL } from "@/components/site/entry-strip";
import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { gnowebUrl, network, realms, REPO_URL } from "@/lib/chain/config";
import { requestsEnabled } from "@/lib/request/api";

export function Footer() {
  return (
    <footer className="mt-24 bg-surface">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-8 py-12 md:grid-cols-[1.2fr_1fr_1fr_1fr] md:gap-10">
        <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
          <Mark className="h-6 w-auto self-start" />
          <p className="max-w-xs text-sm text-muted">
            Two-party trade rooms on Gno.land. Nothing moves until both sides are ready on the same contents.
          </p>
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <p className="mb-1 font-pixel text-[22px] text-frost">Product</p>
          <Link className="py-0.5 hover:text-ink" href="/trade">Rooms</Link>
          <Link className="py-0.5 hover:text-ink" href="/practice">Practice room</Link>
          <Link className="py-0.5 hover:text-ink" href="/board">Board</Link>
          {/* only where the backend that takes them is connected: a static copy of the site promises nothing it cannot do */}
          {requestsEnabled && <Link className="py-0.5 hover:text-ink" href="/request">Private request</Link>}
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <p className="mb-1 font-pixel text-[22px] text-frost">On chain</p>
          <Link className="py-0.5 hover:text-ink" href="/how">How it works</Link>
          <Link className="py-0.5 hover:text-ink" href="/contract">Contract reference</Link>
          {realms.rooms && (
            <a className="py-0.5 hover:text-ink" href={gnowebUrl(realms.rooms)} target="_blank" rel="noreferrer">
              Rooms realm on gno.land
            </a>
          )}
          {realms.board && (
            <a className="py-0.5 hover:text-ink" href={gnowebUrl(realms.board)} target="_blank" rel="noreferrer">
              Board realm on gno.land
            </a>
          )}
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <p className="mb-1 font-pixel text-[22px] text-frost">Source</p>
          <a className="py-0.5 hover:text-ink" href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
          <a className="py-0.5 hover:text-ink" href="https://gno.land" target="_blank" rel="noreferrer">Built on Gno.land</a>
          <a className="py-0.5 hover:text-ink" href="/entry.html">For judges</a>
          <a className="py-0.5 hover:text-ink" href={ENTRY_URL} target="_blank" rel="noreferrer">Gnome Tavern entry on DoraHacks</a>
          <p className="text-muted">{network.name}, chain id {network.chainId}</p>
        </div>
      </div>
      {/* The name, the width of the page, in the two traders' glass. */}
      <div aria-hidden className="shell @container pb-6 pt-2">
        <p className="footer-word font-pixel -ml-[0.03em] whitespace-nowrap text-[length:19.6cqi] leading-[0.86]!">Trade Window</p>
      </div>
    </footer>
  );
}
