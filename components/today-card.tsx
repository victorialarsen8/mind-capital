"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { QuietMenu } from "@/components/quiet-menu";
import { Sources, Verification } from "@/components/bits";
import { FlipCard } from "@/components/flip-card";
import { Crest } from "@/components/shell";

type Deeper = {
  origin: string;
  aboutThinker: string;
  theory: string;
  businessExample: string;
  personalExample: string;
  caseStudy: string;
  opposing: string;
  limitations: string;
  applications: string[];
  readings: { title: string; author: string; note: string }[];
  sources: { label: string; detail: string; url?: string }[];
};

export function TodayCard({
  edition,
  date,
  dateLabel,
  text,
  attribution,
  sourceDetail,
  quoteType,
  certainty,
  verificationStatus,
  angleLabel,
  themeLine,
  perspective,
  question,
  thinkerSlug,
  saved,
  thoughtId,
  deeper,
  share,
}: {
  edition: string;
  date: string;
  dateLabel: string;
  text: string;
  attribution: string;
  sourceDetail: string;
  quoteType: string;
  certainty: string;
  verificationStatus: string;
  angleLabel: string | null;
  themeLine: string;
  perspective: string;
  question: string;
  thinkerSlug: string | null;
  saved: boolean;
  thoughtId: string;
  deeper: Deeper;
  share: { dateLabel: string; edition: string; theme: string; text: string; attribution: string; source: string; perspective: string; question: string };
}) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!open) return;
    titleRef.current?.focus();
    window.scrollTo(0, 0);
  }, [open]);

  function openReading() {
    setLeaving(true);
    window.setTimeout(() => {
      setLeaving(false);
      setOpen(true);
    }, 420);
  }

  function closeReading() {
    setOpen(false);
    window.scrollTo(0, 0);
  }

  if (open) {
    return (
      <article className="reading-view">
        <p className="reading-return">
          <button type="button" className="text-link" onClick={closeReading}>Return to the card</button>
        </p>
        <header className="card-top">
          <Crest size={26} />
          <time dateTime={date}>{dateLabel}</time>
          <span>{edition}</span>
        </header>
        <h1 className="epigraph" tabIndex={-1} ref={titleRef}>{text}</h1>
        <p className="attribution">{attribution}</p>
        <Verification quoteType={quoteType} certainty={certainty} status={verificationStatus} source={sourceDetail} />
        <p className="theme-line">{themeLine}</p>
        {deeperSections(deeper, thinkerSlug)}
      </article>
    );
  }

  return (
    <div className={`stage${leaving ? " is-leaving" : ""}`}>
      <FlipCard
        label={`Thought of the Day, ${edition}`}
        front={
          <>
            <header className="card-top">
              <Crest size={26} />
              <time dateTime={date}>{dateLabel}</time>
              <span>{edition}</span>
            </header>
            <h1 className="pull">{text}</h1>
            <p className="attribution">{attribution}</p>
            <Verification quoteType={quoteType} certainty={certainty} status={verificationStatus} source={sourceDetail} />
            {angleLabel ? <p className="small muted">Another side of a thought you have met: {angleLabel}.</p> : null}
            <p className="theme-line">{themeLine}</p>
          </>
        }
        back={
          <>
            <header className="card-top">
              <Crest size={26} />
              <span>{edition}</span>
            </header>
            <p className="question-label">Perspective</p>
            <p className="perspective">{perspective}</p>
            <p className="question-label">Question of the day</p>
            <p className="question">{question}</p>
            <div className="card-actions">
              <button type="button" className="text-link" onClick={openReading}>Go deeper</button>
              <QuietMenu
                saved={saved}
                contentType="thought"
                contentId={thoughtId}
                journalHref={`/journal/new?date=${date}&thought=${thoughtId}`}
                mentorHref={`/mentor?thought=${thoughtId}`}
                archiveHref="/archive"
                share={share}
              />
            </div>
          </>
        }
      />
    </div>
  );
}

function deeperSections(deeper: Deeper, thinkerSlug: string | null) {
  const sections: { title: string; body: ReactNode }[] = [
    { title: "Origin", body: <p>{deeper.origin}</p> },
    {
      title: "The thinker",
      body: (
        <>
          <p>{deeper.aboutThinker}</p>
          {thinkerSlug ? <p><Link className="text-link" href={`/thinkers/${thinkerSlug}`}>Profile</Link></p> : null}
        </>
      ),
    },
    { title: "The idea", body: <p>{deeper.theory}</p> },
    { title: "In business", body: <p>{deeper.businessExample}</p> },
    { title: "In a life", body: <p>{deeper.personalExample}</p> },
    { title: "A case", body: <p>{deeper.caseStudy}</p> },
    { title: "The other side", body: <p>{deeper.opposing}</p> },
    { title: "Limits", body: <p>{deeper.limitations}</p> },
    {
      title: "In practice",
      body: <ul className="reading-list">{deeper.applications.map((item) => <li key={item}>{item}</li>)}</ul>,
    },
    {
      title: "Further reading",
      body: (
        <ul className="reading-list">
          {deeper.readings.map((item) => (
            <li key={item.title}><em>{item.title}</em>, {item.author}. {item.note}</li>
          ))}
        </ul>
      ),
    },
    { title: "Sources", body: <Sources sources={deeper.sources} heading={null} /> },
  ];
  return (
    <div className="reading-sections">
      {sections.map((section) => (
        <section key={section.title} className="reading-section">
          <h2>{section.title}</h2>
          {section.body}
        </section>
      ))}
    </div>
  );
}
