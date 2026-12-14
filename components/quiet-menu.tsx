"use client";

import Link from "next/link";
import { useState } from "react";
import { bookmarkAction } from "@/app/actions";
import { ShareTools } from "@/components/share-tools";

export function QuietMenu({
  saved,
  contentType,
  contentId,
  journalHref,
  mentorHref,
  archiveHref,
  share,
}: {
  saved: boolean;
  contentType: string;
  contentId: string;
  journalHref: string;
  mentorHref: string;
  archiveHref: string;
  share: { dateLabel: string; edition: string; theme: string; text: string; attribution: string; source: string; perspective: string; question: string; front?: string; ink?: string; muted?: string; accent?: string };
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="quiet-menu">
      <button type="button" className="more" aria-expanded={open} aria-label="More actions" onClick={() => setOpen((value) => !value)}>
        ···
      </button>
      {open ? (
        <div className="more-panel" role="menu">
          <form action={bookmarkAction}>
            <input type="hidden" name="contentType" value={contentType} />
            <input type="hidden" name="contentId" value={contentId} />
            <button type="submit">{saved ? "Saved" : "Save"}</button>
          </form>
          <Link href={journalHref}>Reflect in the journal</Link>
          <Link href={mentorHref}>Discuss with the mentor</Link>
          <Link href={archiveHref}>Archive</Link>
          <ShareTools {...share} quiet />
        </div>
      ) : null}
    </div>
  );
}
