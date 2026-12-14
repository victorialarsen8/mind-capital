import Link from "next/link";
import { notFound } from "next/navigation";
import { QuietMenu } from "@/components/quiet-menu";
import { Sources, Verification } from "@/components/bits";
import { FlipCard } from "@/components/flip-card";
import { Crest } from "@/components/shell";
import { loadDaily } from "@/lib/daily";
import { requireUser } from "@/lib/guard";
import { editionNumber } from "@/lib/membership";
import { themeById } from "@/lib/themes";
import { formatLongDate, zonedClock } from "@/lib/time";
import { isBookmarked } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const today = zonedClock(user.timezone).localDate;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.date || "") ? params.date! : today;
  if (date > today) notFound();
  let daily: Awaited<ReturnType<typeof loadDaily>>;
  try {
    daily = await loadDaily(user, date);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The daily thought could not be prepared.";
    return (
      <div className="page">
        <div className="notice"><strong>The library is not ready. </strong>{message}</div>
      </div>
    );
  }
  if (!daily) {
    return (
      <div className="page">
        <p className="kicker">Before you arrived</p>
        <p>This date is earlier than your membership. The shelves are still open.</p>
        <Link className="text-link" href="/explore">Browse the library</Link>
      </div>
    );
  }
  const { thought, perspective, question, angleLabel } = daily;
  const theme = themeById(thought.theme);
  const saved = await isBookmarked(user.id, "thought", thought.id);
  const deeper = thought.goDeeper;
  const attribution = thought.attribution || "Mind Capital";
  const edition = editionNumber(date);
  const themeLine = `${theme?.name ?? "Thought"} · ${thought.subtopic}`;
  const share = { dateLabel: formatLongDate(date), edition, theme: themeLine, text: thought.text, attribution, source: thought.sourceDetail, perspective, question };
  return (
    <div className="stage">
      <FlipCard
        label={`Thought of the Day, ${edition}`}
        front={
          <>
            <header className="card-top">
              <Crest size={26} />
              <time dateTime={date}>{formatLongDate(date)}</time>
              <span>{edition}</span>
            </header>
            <h1 className="pull">{thought.text}</h1>
            <p className="attribution">{attribution}</p>
            <Verification quoteType={thought.quoteType} certainty={thought.certainty} status={thought.verificationStatus} source={thought.sourceDetail} />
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
              <details className="deeper">
                <summary>Go deeper</summary>
                <div className="deeper-body">
                  <section><h3>Origin</h3><p>{deeper.origin}</p></section>
                  <section><h3>The thinker</h3><p>{deeper.aboutThinker}</p>{thought.thinkerSlug ? <p><Link className="text-link" href={`/thinkers/${thought.thinkerSlug}`}>Profile</Link></p> : null}</section>
                  <section><h3>The idea</h3><p>{deeper.theory}</p></section>
                  <section><h3>In business</h3><p>{deeper.businessExample}</p></section>
                  <section><h3>In a life</h3><p>{deeper.personalExample}</p></section>
                  <section><h3>A case</h3><p>{deeper.caseStudy}</p></section>
                  <section><h3>The other side</h3><p>{deeper.opposing}</p></section>
                  <section><h3>Limits</h3><p>{deeper.limitations}</p></section>
                  <section><h3>In practice</h3><ul>{deeper.applications.map((item) => <li key={item}>{item}</li>)}</ul></section>
                  <section><h3>Reading</h3><ul>{deeper.readings.map((item) => <li key={item.title}><em>{item.title}</em>, {item.author}. {item.note}</li>)}</ul></section>
                  <Sources sources={deeper.sources} />
                </div>
              </details>
              <QuietMenu
                saved={saved}
                contentType="thought"
                contentId={thought.id}
                journalHref={`/journal/new?date=${date}&thought=${thought.id}`}
                mentorHref={`/mentor?thought=${thought.id}`}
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
