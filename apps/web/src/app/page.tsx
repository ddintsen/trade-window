import { HeroTrade } from "@/components/home/hero-trade";
import { HomeLive } from "@/components/home/home-live";
import { TradeStory } from "@/components/home/trade-story";
import { LinkButton } from "@/components/ui/button";
import { roomsDeployed } from "@/lib/chain/config";

export default function Home() {
  return (
    <>
      {/* The first screen is a trade you can run, on the bridge every room shows. */}
      <HeroTrade
        intro={
          <p>
            A trade room for two on Gno.land. Put in GNOT, tokens or NFTs. Once you both mark the same contents ready, everything
            swaps in one transaction.
          </p>
        }
        keys={
          roomsDeployed ? (
            <>
              <LinkButton href="/trade" variant="primary" size="lg" className="h-12 px-3 text-[23px] sm:h-[54px] sm:px-8 sm:text-[25px]">
                Open a room
              </LinkButton>
              <LinkButton href="/practice" variant="secondary" size="lg" className="h-12 px-3 text-[23px] sm:h-[54px] sm:px-6 sm:text-[25px]">
                Practice first
              </LinkButton>
            </>
          ) : (
            <>
              <LinkButton href="/practice" variant="primary" size="lg" className="h-12 px-3 text-[23px] sm:h-[54px] sm:px-8 sm:text-[25px]">
                Try a practice room
              </LinkButton>
              <LinkButton href="/how" variant="secondary" size="lg" className="h-12 px-3 text-[23px] sm:h-[54px] sm:px-6 sm:text-[25px]">
                How it works
              </LinkButton>
            </>
          )
        }
      />

      {/* A phone gets the app: the first screen and nothing to scroll past. */}
      <div className="max-lg:hidden">
        <TradeStory />
        <section className="shell py-16 lg:py-24">
          <HomeLive />
        </section>
      </div>
    </>
  );
}
