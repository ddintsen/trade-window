// The words a maker sends to bring the other side into a room: by email, in
// a chat or through a phone's share sheet. Plain text, so it reads the same
// in any mail client or messenger.

const closing = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

export interface InviteInput {
  roomId: number;
  /** The room's page, in full. */
  url: string;
  /** The one account the room is open to; empty for an open seat. */
  invited: string;
  /** When the room closes, in seconds since 1970. */
  expiresAt: number;
  /** The network the room is on, by name. */
  network: string;
}

export interface Invite {
  subject: string;
  /** The message without the link, for a share sheet that adds the link itself. */
  text: string;
  /** The whole message, link included. */
  body: string;
  /** The message as a mailto: link, addressed to nobody yet. */
  mailto: string;
}

export function invite({ roomId, url, invited, expiresAt, network }: InviteInput): Invite {
  const subject = `Trade room ${roomId} on Trade Window`;
  const who = invited
    ? `It is open to your account ${invited} only.`
    : "Anyone with this link can take the seat, so please keep it between us.";
  const how =
    "Connect Adena, put in what you give and press Ready. Nothing moves until we are both ready on exactly the same contents, and until then either of us can take everything back.";
  const until = `The room is open until ${closing.format(new Date(expiresAt * 1000))} UTC.`;
  const opening = `I opened a trade room for us on Trade Window, on Gno.land ${network}.`;
  const text = [opening, who, how, until].join("\n\n");
  const body = [opening, url, who, how, until].join("\n\n");
  return { subject, text, body, mailto: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}
