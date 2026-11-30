import type { Metadata } from "next";
import Link from "next/link";
import { HowSteps } from "@/components/how/how-steps";
import { VerifiedAssets } from "@/components/site/verified-assets";
import { LinkButton } from "@/components/ui/button";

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
    <div className="py-10 lg:py-14">
      <header className="shell flex flex-col gap-4">
        <h1 className="font-pixel max-w-3xl text-[clamp(3.4rem,2.4rem+3.6vw,6rem)]">
          Nothing moves until you are both ready on the same contents
        </h1>
        <p className="max-w-2xl text-[19px] text-muted">
          A trade room is a small contract on Gno.land with two sides. It counts every change, and it swaps only what both people
          got ready on.
        </p>
      </header>

      <HowSteps className="mt-14 lg:mt-20" />

      <div className="shell">
        <section aria-labelledby="guarantees" className="mt-20 grid gap-8 notch notch-lg slab bg-surface p-6 sm:p-10 lg:mt-28 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <div className="flex flex-col gap-3">
            <h2 id="guarantees" className="font-pixel text-[2.5rem]">
              What the realm holds to
            </h2>
            <p className="text-[15px] text-muted">
              These rules are in the code and covered by its tests. The{" "}
              <Link href="/contract" className="text-ink underline underline-offset-4">
                contract reference
              </Link>{" "}
              lists every function and error.
            </p>
          </div>
          <ul className="flex flex-col gap-4 text-[17px]">
            {GUARANTEES.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="verified" className="mt-8 grid gap-8 notch notch-lg slab bg-surface p-6 sm:p-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <div className="flex flex-col gap-3">
            <h2 id="verified" className="font-pixel text-[2.5rem]">
              Which assets are verified
            </h2>
            <p className="text-[15px] text-muted">
              Anyone can register a token or an NFT under any name, so a room checks the full path, never the name. Ordinary rooms
              take only assets on the realm&apos;s verified list. Each entry carries a public reason, counts a day after it is added,
              and stops counting the moment it is removed. Gno.land has no shared list of official tokens yet: the only official
              issuers are its own realms, such as the one that wraps GNOT.
            </p>
            <p className="text-[15px] text-muted">
              An open-market room takes any registered asset, marks every unverified item and asks both sides to compare full paths.
            </p>
          </div>
          <VerifiedAssets />
        </section>

        <section aria-labelledby="costs" className="mt-8 grid gap-8 notch notch-lg slab bg-surface p-6 sm:p-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <h2 id="costs" className="font-pixel text-[2.5rem]">
            What it costs
          </h2>
          <div className="flex max-w-2xl flex-col gap-3 text-[17px] text-muted">
            <p>
              When a trade settles, Trade Window takes 0.5% of each coin and token that crosses, from each side. NFTs, take-backs and
              cancellations are free. Every action is also a gno.land transaction with a network fee, and actions that store something
              new, like opening a room or adding an asset, lock a small storage deposit, as on every realm.
            </p>
            <p>Practice rooms cost nothing at all: they run in your browser and never touch a chain.</p>
          </div>
        </section>

        <div className="mt-16 flex flex-wrap gap-3">
          <LinkButton href="/practice" variant="primary">
            Try it in a practice room
          </LinkButton>
          <LinkButton href="/trade" variant="secondary">
            Open a room
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
