import { Lamp } from "@/components/room/lamp";

// Every page says what Trade Window is part of: an entry in Gno.land's Gnome
// Tavern hackathon on DoraHacks, built on Gno.land. The two lit lamps are the
// two sides of a room, ready.
export const ENTRY_URL = "https://dorahacks.io/build/52030";

export function EntryStrip() {
  return (
    <aside aria-label="About this project" className="border-b border-control bg-well text-[13px] text-muted">
      <div className="shell flex min-h-8 flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 py-1.5">
        <span aria-hidden className="flex gap-1">
          <Lamp side="maker" lit className="h-3.5 w-3.5" />
          <Lamp side="taker" lit className="h-3.5 w-3.5" />
        </span>
        <a href={ENTRY_URL} target="_blank" rel="noreferrer" className="text-ink underline-offset-4 hover:underline">
          Gnome Tavern<span className="max-[480px]:hidden"> hackathon</span> entry<span className="max-[480px]:hidden"> on DoraHacks</span>
        </a>
        <span aria-hidden>·</span>
        <a href="https://gno.land" target="_blank" rel="noreferrer" className="text-ink underline-offset-4 hover:underline">
          Built on Gno.land
        </a>
      </div>
    </aside>
  );
}
