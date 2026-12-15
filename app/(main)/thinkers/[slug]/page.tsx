import Link from "next/link";
import { notFound } from "next/navigation";
import { bookmarkAction, followAction } from "@/app/actions";
import { Sources, Verification } from "@/components/bits";
import { PlainWords } from "@/components/plain-words";
import { requireUser } from "@/lib/guard";
import { getThinker, isBookmarked, listFollows, thoughtsForThinker } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ThinkerPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const thinker = await getThinker(slug);
  if (!thinker) notFound();
  const following = (await listFollows(user.id)).includes(thinker.id);
  const saved = await isBookmarked(user.id, "thinker", thinker.id);
  const related = await thoughtsForThinker(thinker.slug);
  return (
    <article className="page">
      <p className="kicker">{thinker.era} · {thinker.region}</p>
      <h1 className="serif" style={{ fontSize: "3rem", margin: 0 }}>{thinker.name}</h1>
      <p className="muted">{thinker.epithet}</p>
      <div className="row">
        <form action={followAction}>
          <input type="hidden" name="thinkerId" value={thinker.id} />
          <input type="hidden" name="follow" value={following ? "no" : "yes"} />
          <button className="btn" type="submit">{following ? "Unfollow" : "Follow"}</button>
        </form>
        <form action={bookmarkAction}>
          <input type="hidden" name="contentType" value="thinker" />
          <input type="hidden" name="contentId" value={thinker.id} />
          <button className="btn" type="submit">{saved ? "Saved" : "Save"}</button>
        </form>
      </div>
      <PlainWords plain={thinker.plainWords} />
      <p>{thinker.bio}</p>
      <h2 className="serif">Background</h2>
      <p>{thinker.background}</p>
      <h2 className="serif">Core principles</h2>
      <ul>{thinker.principles.map((item) => <li key={item}>{item}</li>)}</ul>
      <div className="split">
        <section><h2 className="serif">Achievements</h2><ul>{thinker.achievements.map((item) => <li key={item}>{item}</li>)}</ul></section>
        <section><h2 className="serif">Failures</h2><ul>{thinker.failures.map((item) => <li key={item}>{item}</li>)}</ul></section>
      </div>
      <h2 className="serif">Contributions</h2>
      <p>{thinker.contributions}</p>
      <h2 className="serif">Quotations</h2>
      {thinker.quotations.map((quote) => (
        <blockquote key={quote.text} className="panel">
          <p className="serif" style={{ fontSize: "1.5rem", marginTop: 0 }}>{quote.text}</p>
          <Verification quoteType={quote.quoteType} certainty={quote.certainty} status={quote.certainty === "verified" ? "verified" : "needs_review"} />
          <p className="small muted">{quote.source}</p>
        </blockquote>
      ))}
      <h2 className="serif">Key books</h2>
      <ul>{thinker.books.map((book) => <li key={book}>{book}</li>)}</ul>
      <h2 className="serif">Criticism</h2>
      <p>{thinker.criticism}</p>
      <h2 className="serif">Modern lessons</h2>
      <p>{thinker.modernLessons}</p>
      {related.length ? (
        <>
          <h2 className="serif">Related daily thoughts</h2>
          <ul>{related.map((thought) => <li key={thought.id}><Link href={`/thoughts/${thought.slug}`}>{thought.text.slice(0, 90)}</Link></li>)}</ul>
        </>
      ) : null}
      <Sources sources={thinker.sources} />
    </article>
  );
}
