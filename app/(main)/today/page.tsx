import Link from "next/link";
import { notFound } from "next/navigation";
import { bookmarkAction } from "@/app/actions";
import { PageTitle, Sources, Verification } from "@/components/bits";
import { ShareTools } from "@/components/share-tools";
import { loadDaily } from "@/lib/daily";
import { requireUser } from "@/lib/guard";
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
        <div className="notice"><strong>The library is not ready. </strong>{message} An editor can import the content files from the desk.</div>
      </div>
    );
  }
  if (!daily) {
    return (
      <div className="page">
        <PageTitle kicker="Archive" title="Before you arrived">
          This date is earlier than your account. The library is still there to browse.
        </PageTitle>
        <Link className="btn" href="/explore">Explore the library</Link>
      </div>
    );
  }
  const { thought, perspective, question, angleLabel } = daily;
  const theme = themeById(thought.theme);
  const saved = await isBookmarked(user.id, "thought", thought.id);
  const deeper = thought.goDeeper;
  return (
    <article className="page">
      <p className="kicker">Thought of the Day · {formatLongDate(date)}</p>
      <p className="small muted" style={{ marginTop: 0 }}>{theme?.name} · {thought.subtopic}</p>
      <h1 className="pull">{thought.text}</h1>
      <p className="attribution">{thought.attribution || "Mind Capital"}{thought.sourceDetail ? ` — ${thought.sourceDetail}` : ""}</p>
      <div style={{ marginTop: "1rem" }}>
        <Verification quoteType={thought.quoteType} certainty={thought.certainty} status={thought.verificationStatus} />
      </div>
      {angleLabel ? <p className="small muted">A return visit, from another angle: {angleLabel}.</p> : null}
      <hr className="rule" />
      <p className="kicker">Perspective</p>
      <p style={{ fontSize: "1.08rem" }}>{perspective}</p>
      <p className="kicker">Question of the day</p>
      <p className="question">{question}</p>
      <div className="row no-print" style={{ marginTop: "1.4rem" }}>
        <form action={bookmarkAction}>
          <input type="hidden" name="contentType" value="thought" />
          <input type="hidden" name="contentId" value={thought.id} />
          <button className="btn" type="submit">{saved ? "Saved" : "Save"}</button>
        </form>
        <Link className="btn" href={`/journal/new?date=${date}&thought=${thought.id}`}>Write in the journal</Link>
        <Link className="btn" href={`/mentor?thought=${thought.id}`}>Discuss with the mentor</Link>
        <Link className="btn" href="/archive">Archive</Link>
      </div>
      <div style={{ marginTop: "0.8rem" }} className="no-print">
        <ShareTools dateLabel={formatLongDate(date)} text={thought.text} attribution={thought.attribution || "Mind Capital"} source={thought.sourceDetail} perspective={perspective} question={question} />
      </div>
      <details className="deeper">
        <summary className="btn-primary">Go deeper</summary>
        <div className="deeper-body">
          <section><h3>Origin and background</h3><p>{deeper.origin}</p></section>
          <section><h3>About the thinker</h3><p>{deeper.aboutThinker}</p>{thought.thinkerSlug ? <p><Link href={`/thinkers/${thought.thinkerSlug}`}>Open the profile</Link></p> : null}</section>
          <section><h3>Broader theory</h3><p>{deeper.theory}</p></section>
          <section><h3>A business example</h3><p>{deeper.businessExample}</p></section>
          <section><h3>A personal-life example</h3><p>{deeper.personalExample}</p></section>
          <section><h3>Case</h3><p>{deeper.caseStudy}</p></section>
          <section><h3>An opposing perspective</h3><p>{deeper.opposing}</p></section>
          <section><h3>Limitations</h3><p>{deeper.limitations}</p></section>
          <section>
            <h3>Practical applications</h3>
            <ul>{deeper.applications.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h3>Recommended reading</h3>
            <ul>{deeper.readings.map((item) => <li key={item.title}><strong>{item.title}</strong>, {item.author}. {item.note}</li>)}</ul>
          </section>
          <Sources sources={deeper.sources} />
        </div>
      </details>
    </article>
  );
}
