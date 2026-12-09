"use client";

import { network } from "@/lib/chain/config";
import { shortAddress } from "@/lib/format";
import { invite } from "@/lib/invite";
import { asset } from "@/lib/site";
import { buttonClass } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy";

/**
 * Everything the maker needs to bring the other side in: the room's link in
 * plain sight, a button to copy it, an email already written, and the
 * device's own share sheet where it has one.
 */
export function InvitePanel({ roomId, path, invited, expiresAt }: { roomId: number; path: string; invited: string; expiresAt: number }) {
  // The page renders only in the browser, once the room has loaded.
  const url = typeof window === "undefined" ? "" : `${window.location.origin}${asset(path)}`;
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  if (!url) return null;
  const message = invite({ roomId, url, invited, expiresAt, network: network.name });

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-[15px] text-muted">
        {invited ? (
          <>
            Waiting for <span className="text-ink">{shortAddress(invited)}</span>. Send them this link: only that account can put items in.
          </>
        ) : (
          "Waiting for someone to join. Anyone with this link can take the seat, so send it only to the person you trade with."
        )}
      </p>
      <p className="notch well truncate px-3 py-2 font-mono text-[13px] text-frost" title={url}>
        {url.replace(/^https?:\/\//, "")}
      </p>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={url} label="Copy link" done="Link copied" className={buttonClass("secondary", "md")} />
        <a href={message.mailto} className={buttonClass("quiet", "md")}>
          Email it
        </a>
        {canShare && (
          <button
            type="button"
            className={buttonClass("quiet", "md")}
            onClick={() => {
              // Closing the share sheet without choosing anything is not an error.
              navigator.share({ title: message.subject, text: message.text, url }).catch(() => {});
            }}
          >
            Share
          </button>
        )}
      </div>
    </div>
  );
}
