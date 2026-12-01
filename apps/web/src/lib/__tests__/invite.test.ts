import { describe, expect, it } from "vitest";
import { invite } from "../invite";

const base = { roomId: 12, url: "https://tradewindow.xyz/trade/12", expiresAt: Date.UTC(2026, 11, 2, 21, 40) / 1000, network: "Onyx testnet" };

describe("room invite", () => {
  it("names the one account a room is open to", () => {
    const m = invite({ ...base, invited: "g1abcdefghijklmnopqrstuvwxyz0123456789ab" });
    expect(m.subject).toBe("Trade room 12 on Trade Window");
    expect(m.body).toContain("https://tradewindow.xyz/trade/12");
    expect(m.body).toContain("open to your account g1abcdefghijklmnopqrstuvwxyz0123456789ab only");
    expect(m.body).not.toContain("Anyone with this link");
  });

  it("warns that anyone with the link can take an open seat", () => {
    const m = invite({ ...base, invited: "" });
    expect(m.body).toContain("Anyone with this link can take the seat");
  });

  it("gives the closing time in UTC, whatever the sender's time zone", () => {
    expect(invite({ ...base, invited: "" }).body).toContain("open until 2 December at 21:40 UTC");
  });

  it("leaves the link out of the share text and puts it in the email", () => {
    const m = invite({ ...base, invited: "" });
    expect(m.text).not.toContain(base.url);
    expect(decodeURIComponent(m.mailto.split("body=")[1])).toBe(m.body);
    expect(m.mailto.startsWith("mailto:?subject=Trade%20room%2012%20on%20Trade%20Window&body=")).toBe(true);
  });
});
