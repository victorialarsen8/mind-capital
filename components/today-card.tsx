"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { QuietMenu } from "@/components/quiet-menu";
import { Sources, Verification } from "@/components/bits";
import { FlipCard } from "@/components/flip-card";
import { PlainWords } from "@/components/plain-words";
import { Crest } from "@/components/shell";

type Tokens = {
  page: string;
  pageEnd: string;
  ink: string;
  muted: string;
  cardFront: string;
  cardFrontInk: string;
  cardFrontMuted: string;
  cardBack: string;
  cardBackInk: string;
  cardBackMuted: string;
  accent: string;
  line: string;
};

export type CardLook = {
  id: string;
  name: string;
  ornament: "gold-rule" | "greek-key" | "brass-rule" | "hairline" | "none";
  artwork: string | null;
  light: Tokens;
  dark: Tokens;
};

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

function useScheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains("dark"));
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark ? "dark" : "light";
}

export function lookStyle(tokens: Tokens): CSSProperties {
  return {
    ["--card-page" as string]: tokens.page,
    ["--card-page-end" as string]: tokens.pageEnd,
    ["--card-ink" as string]: tokens.ink,
    ["--card-muted" as string]: tokens.muted,
    ["--card-front" as string]: tokens.cardFront,
    ["--card-front-ink" as string]: tokens.cardFrontInk,
    ["--card-front-muted" as string]: tokens.cardFrontMuted,
    ["--card-back" as string]: tokens.cardBack,
    ["--card-back-ink" as string]: tokens.cardBackInk,
    ["--card-back-muted" as string]: tokens.cardBackMuted,
    ["--card-accent" as string]: tokens.accent,
    ["--card-line" as string]: tokens.line,
  };
}

export function TodayCard({
  look,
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
  plainWords,
  share,
  fontStyle = "classic",
  textSize = "standard",
  cardFinish = "gold",
  userBackground = false,
}: {
  look: CardLook;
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
  plainWords?: { meaning: string; example: string } | null;
  share: { dateLabel: string; edition: string; theme: string; text: string; attribution: string; source: string; perspective: string; question: string; front: string; ink: string; muted: string; accent: string };
  fontStyle?: string;
  textSize?: string;
  cardFinish?: string;
  userBackground?: boolean;
}) {
  const typeClass = `card-font-${fontStyle} card-size-${textSize} finish-${cardFinish}`;
  const ground = userBackground ? { ["--user-bg" as string]: "url(/api/background)" } : undefined;
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const scheme = useScheme();
  const tokens = look[scheme];
  const style = lookStyle(tokens);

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
      <div className={`themed-ground${userBackground ? " has-user-bg" : ""}`} style={{ ...style, ...ground }}>
        {look.artwork && !userBackground ? <img className="atmosphere" src={look.artwork} alt="" /> : null}
        <article className={`reading-view ${typeClass}`}>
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
          {deeperSections(deeper, thinkerSlug, plainWords)}
        </article>
      </div>
    );
  }

  return (
    <div className={`stage themed${leaving ? " is-leaving" : ""}${userBackground ? " has-user-bg" : ""}`} style={{ ...style, ...ground }}>
      {look.artwork && !userBackground ? <img className="atmosphere" src={look.artwork} alt="" /> : null}
      <FlipCard
        className={`invite ornament-${look.ornament} ${typeClass}`}
        label={`Thought of the Day, ${edition}`}
        front={
          <>
            {look.ornament === "greek-key" ? <div className="meander" /> : null}
            <header className="card-top">
              <Crest size={26} />
              <time dateTime={date}>{dateLabel}</time>
              <span>{edition}</span>
            </header>
            <h1 className="pull">{text}</h1>
            <CardMark ornament={look.ornament} />
            <p className="author-caps">{attribution}</p>
            {look.ornament === "greek-key" ? <img className="laurel" src="/appearance/laurel.svg" alt="" /> : null}
            {look.ornament === "greek-key" ? <div className="meander" /> : null}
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
            <Verification quoteType={quoteType} certainty={certainty} status={verificationStatus} source={sourceDetail} />
            {angleLabel ? <p className="small">Another side of a thought you have met: {angleLabel}.</p> : null}
            <p className="theme-line">{themeLine}</p>
            <div className="card-actions">
              <button type="button" className="text-link" onClick={openReading}>Go deeper</button>
              <a className="text-link" href="#discussion">Discussion</a>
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

export function CardMark({ ornament }: { ornament: CardLook["ornament"] }) {
  if (ornament === "none" || ornament === "greek-key") return null;
  return <span className={`invite-mark ${ornament === "hairline" ? "is-plain" : ""}`} aria-hidden />;
}

function deeperSections(deeper: Deeper, thinkerSlug: string | null, plain?: { meaning: string; example: string } | null) {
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
      <PlainWords plain={plain} />
      {sections.map((section) => (
        <section key={section.title} className="reading-section">
          <h2>{section.title}</h2>
          {section.body}
        </section>
      ))}
    </div>
  );
}
