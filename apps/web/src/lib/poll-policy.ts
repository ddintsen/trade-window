// When a timer tick may start a read.
//
// A room is read every three seconds, and the testnet node can take longer
// than that to answer. If every tick restarted the read, no answer would ever
// arrive. So a tick leaves a running read alone, and gives it up only when it
// is older than PATIENCE_MS. A read asked for on purpose (after a signature,
// on return to the tab) always starts at once.

/** How long a tick waits for a running read before it starts a new one. */
export const PATIENCE_MS = 50_000;

/** Whether a tick at `now` starts a read, given when the running one began (null: none is running). */
export function tickStarts(runningSince: number | null, now: number, patienceMs = PATIENCE_MS): boolean {
  return runningSince === null || now - runningSince >= patienceMs;
}
