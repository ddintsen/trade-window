import { describe, expect, it } from "vitest";
import { hexHash, pickSettlement, receiptUrl } from "@/lib/chain/settlement";
import { receivedText } from "@/components/trade/settlement-receipt";

const ROOMS = "gno.land/r/nym-tradewindow001/rooms";
// Room 1 on Onyx: settled on version 4 in block 1,435,335.
const HASH_B64 = Buffer.from("C01FD8BA64FFB440632CF51D21736152540D5A52876BD58842765F73435A06B6", "hex").toString("base64");
const settled = (id: string, version: string, extra: Partial<{ success: boolean; pkg_path: string; type: string }> = {}) => ({
  hash: HASH_B64,
  block_height: 1435335,
  success: extra.success ?? true,
  response: {
    events: [
      { __typename: "GnoEvent", type: "Locked", pkg_path: ROOMS, attrs: [{ key: "id", value: id }] },
      {
        __typename: "GnoEvent",
        type: extra.type ?? "Settled",
        pkg_path: extra.pkg_path ?? ROOMS,
        attrs: [{ key: "id", value: id }, { key: "version", value: version }, { key: "feeBps", value: "50" }],
      },
    ],
  },
});

describe("the settlement receipt", () => {
  it("turns the indexer's base64 hash into the RPC's hex", () => {
    expect(hexHash(HASH_B64)).toBe("C01FD8BA64FFB440632CF51D21736152540D5A52876BD58842765F73435A06B6");
    expect(hexHash("not a hash")).toBeNull();
  });

  it("finds the transaction whose Settled event names this room and version", () => {
    expect(pickSettlement([settled("1", "4")], ROOMS, 1, 4)).toEqual({ hash: "C01FD8BA64FFB440632CF51D21736152540D5A52876BD58842765F73435A06B6", height: 1435335 });
  });

  it("refuses another room, another version, another realm, another event or a failed transaction", () => {
    expect(pickSettlement([settled("2", "4")], ROOMS, 1, 4)).toBeNull();
    expect(pickSettlement([settled("1", "3")], ROOMS, 1, 4)).toBeNull();
    expect(pickSettlement([settled("1", "4", { pkg_path: "gno.land/r/someone/rooms" })], ROOMS, 1, 4)).toBeNull();
    expect(pickSettlement([settled("1", "4", { type: "Cancelled" })], ROOMS, 1, 4)).toBeNull();
    expect(pickSettlement([settled("1", "4", { success: false })], ROOMS, 1, 4)).toBeNull();
    expect(pickSettlement(null, ROOMS, 1, 4)).toBeNull();
  });

  it("links the receipt on the RPC without the port", () => {
    expect(receiptUrl("ABC")).toMatch(/^https:\/\/rpc\.onyx\.testnets\.gno\.land\/tx\?hash=0xABC$/);
  });

  it("says what arrives after the fee: Room 1's amounts", () => {
    expect(receivedText([{ kind: "coin", denom: "ugnot", amount: "1100000" }], 50)).toBe("1.0945 GNOT");
    expect(receivedText([], 50)).toBe("nothing");
  });
});
