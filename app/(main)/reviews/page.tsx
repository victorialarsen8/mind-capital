import Link from "next/link";
import { generateReviewAction } from "@/app/actions";
import { PageTitle } from "@/components/bits";
import { MemberNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { getReview, listReviews } from "@/lib/store";
import { isoWeekKey, monthKey, zonedClock } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ period?: string; key?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const clock = zonedClock(user.timezone);
  const period = params.period === "monthly" ? "monthly" : "weekly";
  const key = params.key || (period === "monthly" ? monthKey(clock.localDate) : isoWeekKey(clock.localDate));
  const review = await getReview(user.id, period, key);
  const history = await listReviews(user.id);
  const content = review?.content as Record<string, unknown> | undefined;
  return (
    <div className="page">
      <MemberNav />
      <PageTitle kicker="Membership" title="Reviews">
        Journal text is included only when you have allowed it. Nothing here measures intelligence or personality.
      </PageTitle>
      <div className="row">
        <form action={generateReviewAction}><input type="hidden" name="period" value="weekly" /><button className="btn-primary" type="submit">Prepare this week</button></form>
        <form action={generateReviewAction}><input type="hidden" name="period" value="monthly" /><button className="btn" type="submit">Prepare this month</button></form>
      </div>
      {content ? <ReviewView content={content} /> : <p>No review is stored for {key} yet.</p>}
      <h2 className="serif">Earlier reviews</h2>
      <ul>
        {history.map((item) => (
          <li key={`${item.period}-${item.periodKey}`}><Link href={`/reviews?period=${item.period}&key=${item.periodKey}`}>{item.period} {item.periodKey}</Link></li>
        ))}
      </ul>
    </div>
  );
}

function ReviewView({ content }: { content: Record<string, unknown> }) {
  const note = String(content.note || "");
  if (content.kind === "weekly") {
    const thoughts = (content.thoughts as Array<{ date: string; slug: string; subtopic: string; question: string }>) || [];
    const journal = content.journal as { included: boolean; note?: string; entries?: Array<{ date: string; excerpt: string; tags: string[] }> };
    const challenge = content.nextChallenge as { slug: string; title: string; prompt: string };
    const book = content.recommendedBook as { slug: string; title: string; authors: string } | null;
    const thinker = content.recommendedThinker as { slug: string; name: string } | null;
    return (
      <article className="stack" style={{ marginTop: "1.2rem" }}>
        <p className="kicker">{String(content.rangeLabel)}</p>
        <h2 className="serif">Seven days, or however many you opened</h2>
        <ul>{thoughts.map((thought) => <li key={thought.date}><Link href={`/thoughts/${thought.slug}`}>{thought.date}: {thought.subtopic}</Link> — {thought.question}</li>)}</ul>
        <p>Concepts: {((content.concepts as string[]) || []).join(", ") || "None opened."}</p>
        {journal?.included ? (
          <section>{journal.entries?.map((entry) => <p key={entry.date}><strong>{entry.date}.</strong> {entry.excerpt}</p>)}</section>
        ) : <p>{journal?.note}</p>}
        <p>{((content.alternativePerspectives as string[]) || []).join(" ")}</p>
        {challenge?.slug ? <p>Next challenge: <Link href={`/challenges/${challenge.slug}`}>{challenge.title}</Link>. {challenge.prompt}</p> : null}
        {book ? <p>A book outside the week’s centre of gravity: <Link href={`/library/${book.slug}`}>{book.title}</Link>, {book.authors}.</p> : null}
        {thinker ? <p>A thinker to follow who is not already a favourite: <Link href={`/thinkers/${thinker.slug}`}>{thinker.name}</Link>.</p> : null}
        <p className="small muted">{note}</p>
      </article>
    );
  }
  return (
    <article className="stack" style={{ marginTop: "1.2rem" }}>
      <h2 className="serif">{String(content.periodKey)}</h2>
      <ul>{((content.topics as Array<{ theme: string; count: number }>) || []).map((topic) => <li key={topic.theme}>{topic.theme}: {topic.count}</li>)}</ul>
      <p>Models you practised: {((content.models as Array<{ name: string }>) || []).map((model) => model.name).join(", ") || "None recorded."}</p>
      {((content.reflectionPatterns as string[]) || []).map((line) => <p key={line}>{line}</p>)}
      <h3 className="serif">Open questions</h3>
      <ul>{((content.openQuestions as string[]) || []).map((question) => <li key={question}>{question}</li>)}</ul>
      <h3 className="serif">Tentative observations</h3>
      {((content.blindSpots as string[]) || []).map((line) => <p key={line}>{line}</p>)}
      <h3 className="serif">Lessons you wrote down</h3>
      <ul>{((content.lessons as string[]) || []).map((line) => <li key={line}>{line}</li>)}</ul>
      <p>{String(content.nextFocus || "")}</p>
      <p className="small muted">{note}</p>
    </article>
  );
}
