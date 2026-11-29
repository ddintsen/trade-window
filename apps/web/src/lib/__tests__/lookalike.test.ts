import { describe, expect, it } from "vitest";
import { assetMeta } from "@/lib/chain/assets";
import { WUGNOT_KEY } from "@/lib/chain/config";
import type { TokenInfo } from "@/lib/chain/types";
import { verifiedList } from "@/lib/chain/verified";
import { foldName, looksLikeVerified } from "@/components/trade/items";

const USDC = "gno.land/r/issuer/usdc.USDC";
const token = (key: string, symbol: string, name: string): TokenInfo => ({ key, symbol, name, decimals: 6 }) as TokenInfo;
const tokens = new Map<string, TokenInfo>([
  [USDC, token(USDC, "USDC", "USD Coin")],
  ["gno.land/r/fake/usdc.USDC", token("gno.land/r/fake/usdc.USDC", "USDC", "Totally real")],
  ["gno.land/r/fake/name.UC", token("gno.land/r/fake/name.UC", "UC", "U S D C0in")],
  ["gno.land/r/fake/wrap.WUG", token("gno.land/r/fake/wrap.WUG", "WUGNOT", "Wrapped GNOT")],
  ["gno.land/r/other/blue.BLUE", token("gno.land/r/other/blue.BLUE", "BLUE", "Blue Token")],
]);
const list = verifiedList(
  [
    { kind: "coin", key: "ugnot", reason: "native", since: 0, active: true },
    { kind: "token", key: WUGNOT_KEY, reason: "wrapped", since: 0, active: true },
    { kind: "token", key: USDC, reason: "issuer", since: 0, active: true },
  ],
  100,
);
const check = (key: string) => looksLikeVerified({ kind: "token", denom: key }, assetMeta("token", key, tokens), list, tokens);

describe("look-alike tokens", () => {
  it("reads names the way people do", () => {
    expect(foldName("U S D C0in")).toBe("usdcoin");
    expect(foldName("Wrapped-GNOT")).toBe("wrappedgnot");
  });

  it("flags a token that copies a verified token's symbol or name", () => {
    expect(check("gno.land/r/fake/usdc.USDC")).toBe("Looks like USDC, but it is a different token.");
    expect(check("gno.land/r/fake/name.UC")).toBe("Looks like USDC, but it is a different token.");
  });

  it("still flags anything that calls itself GNOT", () => {
    expect(check("gno.land/r/fake/wrap.WUG")).toBe("Calls itself GNOT, but it is a different token.");
  });

  it("leaves the verified token itself and unrelated tokens alone", () => {
    expect(check(USDC)).toBeNull();
    expect(check(WUGNOT_KEY)).toBeNull();
    expect(check("gno.land/r/other/blue.BLUE")).toBeNull();
  });
});
