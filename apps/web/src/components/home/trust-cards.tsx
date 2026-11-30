import type { ReactNode } from "react";
import { FakeMock, PriceMock, WalkMock } from "@/components/home/trust-mocks";
import { LinkButton } from "@/components/ui/button";
import { cx } from "@/lib/cx";

// What makes a room safe with a stranger, one check at a time. On wide
// screens the cards stack like a deck as the page scrolls; each picture is
// the trade window's own parts, and pointing at a card plays its moment.

const CARDS: { title: string; body: string; mock: ReactNode }[] = [
  {
    title: "Fakes stay out",
    body: "Anyone can register a token under any name, so a room checks the full contract path, never the name. Ordinary rooms take only verified assets, and the window flags anything that imitates one.",
    mock: <FakeMock />,
  },
  {
    title: "Name your price",
    body: "Put your side in and say what you want for it. Anyone can accept in one signature, and the trade settles in that same transaction.",
    mock: <PriceMock />,
  },
  {
    title: "Walk away any time",
    body: "Until the swap either side can take items back or cancel. After the room expires anyone can cancel it, and the deposits still go only to their owners.",
    mock: <WalkMock />,
  },
];

const STACK_TOP = ["lg:top-24", "lg:top-[7.25rem]", "lg:top-[8.5rem]"];

export function TrustCards() {
  return (
    <section aria-labelledby="strangers" className="bg-surface">
      <div className="shell flex flex-col gap-10 py-16 lg:py-24">
        <div className="flex max-w-3xl flex-col gap-4">
          <h2 id="strangers" className="font-pixel text-[clamp(3rem,2.2rem+2.8vw,4.8rem)]">
            Built for trading with strangers
          </h2>
          <p className="max-w-2xl text-[17px] text-muted">
            You never send first and hope. The contract holds both sides until both agree on the same contents.
          </p>
        </div>
        <ul className="flex flex-col gap-4 lg:gap-0">
          {CARDS.map((c, i) => (
            <li
              key={c.title}
              className={cx(
                "group grid gap-6 notch notch-lg slab bg-ground p-6 sm:p-8 lg:sticky lg:mb-[28vh] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14 lg:p-12 lg:last:mb-0",
                STACK_TOP[i],
              )}
              style={{ zIndex: i + 1 }}
            >
              {c.mock}
              <div className="flex flex-col gap-3">
                <h3 className="font-pixel text-[clamp(2rem,1.6rem+1.4vw,3.2rem)] leading-none">{c.title}</h3>
                <p className="max-w-xl text-[17px] text-muted">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function TryItBand({ live }: { live: boolean }) {
  return (
    <section aria-labelledby="try" className="shell py-16 lg:py-24">
      <div className="flex flex-col items-start gap-6 notch notch-lg slab bg-surface p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between lg:p-14">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="try" className="font-pixel text-[clamp(3rem,2.2rem+2.8vw,4.8rem)] leading-[0.95]">
            Try a trade in two minutes
          </h2>
          <p className="text-[17px] text-muted">Trade with the gnome trader in a practice room. No wallet, nothing on chain, the same rules.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/practice" variant="primary">
            Open a practice room
          </LinkButton>
          {live && (
            <LinkButton href="/trade" variant="secondary">
              Open a real room
            </LinkButton>
          )}
        </div>
      </div>
    </section>
  );
}
