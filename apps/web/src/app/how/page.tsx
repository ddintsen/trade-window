import type { Metadata } from "next";
import Link from "next/link";
import { Fold } from "@/components/how/fold";
import { HowShows } from "@/components/how/how-shows";
import { VerifiedAssets } from "@/components/site/verified-assets";
import { LinkButton } from "@/components/ui/button";
import { requestsEnabled } from "@/lib/request/api";
import { asset } from "@/lib/site";

export const metadata: Metadata = {
  title: "How it works",
  description: "Both sides put their items in, both get ready on exactly the same contents, and the second ready mark swaps everything in one transaction.",
};

const GUARANTEES = [
  "Only the two parties can deposit, take back, get ready or take a ready mark back.",
  "Deposits leave the realm only by the room's rules: back to their owner on withdrawal or cancellation, to the other side on settlement.",
  "The admin can pause new rooms, deposits and ready marks, set the fee for rooms opened later (at most 1%), and verify assets, each verification counting only a day later. It can never move a deposit. Taking back, clearing a ready mark and cancelling always work.",
  "If any transfer in a transaction fails, the whole transaction fails and nothing moves.",
  "Realm code on gno.land cannot be changed after it is deployed. What you read is what runs.",
];

export default function HowPage() {
  return (
    <div className="pb-10 lg:pb-14">
      <HowShows />

      <div className="shell">
        <div className="mt-8 flex flex-col gap-3 lg:mt-28 lg:gap-8">
          <Fold
            id="guarantees"
            title="What the realm holds to"
            intro={
              <p>
                These rules are in the code and covered by its tests. The{" "}
                <Link href="/contract" className="text-ink underline underline-offset-4">
                  contract reference
                </Link>{" "}
                lists every function and error.
              </p>
            }
          >
            <ul className="flex flex-col gap-4 text-[17px]">
              {GUARANTEES.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </Fold>

          <Fold
            id="verified"
            title="Which assets are verified"
            intro={
              <>
                <p>
                  Anyone can register a token or an NFT under any name, so a room checks the full path, never the name. Ordinary rooms
                  take only assets on the realm&apos;s verified list. Each entry carries a public reason, counts a day after it is added,
                  and stops counting the moment it is removed. Gno.land has no shared list of official tokens yet: the only official
                  issuers are its own realms, such as the one that wraps GNOT.
                </p>
                <p>An open-market room takes any registered asset, marks every unverified item and asks both sides to compare full paths.</p>
              </>
            }
          >
            <VerifiedAssets />
          </Fold>

          <Fold id="costs" title="What it costs">
            <div className="flex max-w-2xl flex-col gap-3 text-[17px] text-muted">
              <p>
                When a trade settles, Trade Window takes 0.5% of each coin and token that crosses, from each side. NFTs, take-backs and
                cancellations are free. Every action is also a gno.land transaction with a network fee, and actions that store something
                new, like opening a room or adding an asset, lock a small storage deposit, as on every realm.
              </p>
              <p>Practice rooms cost nothing at all: they run in your browser and never touch a chain.</p>
            </div>
          </Fold>
        </div>

        <nav aria-label="More" className="mt-8 flex flex-col gap-1 lg:hidden">
          {[
            { href: "/contract", label: "Contract reference" },
            ...(requestsEnabled ? [{ href: "/request", label: "Private trade request" }] : []),
          ].map((l) => (
            <Link key={l.href} href={l.href} className="notch flex h-12 items-center bg-surface px-4 text-[16px] text-ink active:bg-control">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="mt-16 flex flex-wrap gap-3 max-lg:mt-8">
          <LinkButton href="/practice" variant="primary">
            Try it in a practice room
          </LinkButton>
          <LinkButton href="/trade" variant="secondary">
            Open a room
          </LinkButton>
        </div>

        <a href={asset("/entry.html")} className="mt-4 inline-flex min-h-11 items-center text-[15px] text-muted underline underline-offset-4 hover:text-ink">
          How to check it
        </a>
      </div>
    </div>
  );
}
