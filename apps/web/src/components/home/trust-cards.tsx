import { buttonClass, LinkButton } from "@/components/ui/button";

// What makes a room safe with a stranger, each shown as the window shows it.
// The mock-ups are the real interface's words; nothing here is live data.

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
        <ul className="grid gap-4 lg:grid-cols-3">
          <li className="flex flex-col gap-5 notch notch-lg slab bg-ground p-6 sm:p-8">
            <div className="flex flex-col justify-center gap-1 bg-raise p-4 text-[15px] lg:min-h-[9.5rem]" aria-hidden>
              <p className="font-semibold">GNOT</p>
              <p className="break-all font-mono text-[13px] text-muted">gno.land/r/someone/gnot.GNOT</p>
              <p className="text-[13px] font-medium text-alert">Calls itself GNOT, but it is a different token.</p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="font-pixel text-[2rem] leading-none">Fakes stay out</h3>
              <p className="text-[16px] text-muted">
                A room checks the full contract path, never the name. Ordinary rooms take only verified assets, and the window flags anything that imitates one.
              </p>
            </div>
          </li>
          <li className="flex flex-col gap-5 notch notch-lg slab bg-ground p-6 sm:p-8">
            <div className="flex flex-col justify-center gap-3 bg-raise p-4 text-[15px] lg:min-h-[9.5rem]" aria-hidden>
              <p className="text-muted">Their price</p>
              <p className="font-semibold">2 wrapped GNOT for 2 GNOT</p>
              <span className={buttonClass("primary", "sm", "pointer-events-none w-fit")}>Accept their price</span>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="font-pixel text-[2rem] leading-none">Name your price</h3>
              <p className="text-[16px] text-muted">
                Put your side in and say what you want for it. Anyone can accept in one signature, and the trade settles in that same transaction.
              </p>
            </div>
          </li>
          <li className="flex flex-col gap-5 notch notch-lg slab bg-ground p-6 sm:p-8">
            <div className="flex flex-col justify-center gap-3 bg-raise p-4 text-[15px] lg:min-h-[9.5rem]" aria-hidden>
              <p className="text-muted">Before the swap</p>
              <p className="font-semibold">Take back · Cancel trade</p>
              <p className="text-[13px] text-muted">Every deposit goes home to its owner.</p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="font-pixel text-[2rem] leading-none">Walk away any time</h3>
              <p className="text-[16px] text-muted">
                Until the swap either side can take items back or cancel. After the room expires anyone can cancel it, and the deposits still go only to their owners.
              </p>
            </div>
          </li>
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
