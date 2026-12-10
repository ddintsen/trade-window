import { describe, expect, it } from "vitest";
import { PATIENCE_MS, tickStarts } from "@/lib/poll-policy";

describe("when a timer tick starts a read", () => {
  it("starts one when none is running", () => {
    expect(tickStarts(null, 1_000)).toBe(true);
  });

  it("leaves a running read alone, so a node slower than the interval still gets its answer through", () => {
    // A room ticks every 3 seconds; the read began 4, 20 and 49 seconds ago.
    for (const age of [4_000, 20_000, PATIENCE_MS - 1]) expect(tickStarts(10_000, 10_000 + age)).toBe(false);
  });

  it("gives a read up once it is older than the patience limit", () => {
    expect(tickStarts(10_000, 10_000 + PATIENCE_MS)).toBe(true);
  });

  it("waits longer than one read is allowed to take, so the read's own time limit speaks first", async () => {
    const { QUERY_TIMEOUT_MS } = await import("@/lib/chain/rpc");
    expect(PATIENCE_MS).toBeGreaterThan(QUERY_TIMEOUT_MS);
  });
});
