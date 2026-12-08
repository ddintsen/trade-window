// Every page says what Trade Window is part of: an entry in Gno.land's Gnome
// Tavern hackathon on DoraHacks, built on Gno.land.
export const ENTRY_URL = "https://dorahacks.io/build/52030";

export function EntryStrip() {
  return (
    <aside aria-label="About this project" className="bg-well text-[13px] text-muted">
      <div className="shell flex min-h-8 flex-wrap items-center justify-center gap-x-6 gap-y-0.5 py-1.5">
        <a href={ENTRY_URL} target="_blank" rel="noreferrer" className="relative text-ink underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3 hover:underline">
          Gnome Tavern<span className="max-[480px]:hidden"> hackathon</span> entry<span className="max-[480px]:hidden"> on DoraHacks</span>
        </a>
        <a href="https://gno.land" target="_blank" rel="noreferrer" className="relative text-ink underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3 hover:underline">
          Built on Gno.land
        </a>
      </div>
    </aside>
  );
}
