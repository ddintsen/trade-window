import { QuietScene } from "@/components/trade/quiet-scene";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="shell grid items-center gap-8 py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:py-20">
      <div className="flex flex-col items-start gap-5">
        <h1 className="font-pixel text-[clamp(3rem,2.3rem+2.4vw,4.5rem)]">There is nothing at this address</h1>
        <p className="max-w-xl text-[17px] text-muted">
          The link may be mistyped, or the page moved when Trade Window went on chain.
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/practice" variant="primary">
            Practice rooms
          </LinkButton>
          <LinkButton href="/trade" variant="secondary">
            Rooms
          </LinkButton>
          <LinkButton href="/" variant="quiet">
            Start page
          </LinkButton>
        </div>
      </div>
      <QuietScene kind="lost" className="notch notch-lg -mx-4 h-[16rem] bg-[#0b0e0d] sm:mx-0 sm:h-[24rem] lg:h-[30rem]" />
    </div>
  );
}
