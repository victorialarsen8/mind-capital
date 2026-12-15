import Link from "next/link";
import { notFound } from "next/navigation";
import { bookmarkAction } from "@/app/actions";
import { Sources, Verification } from "@/components/bits";
import { PlainWords } from "@/components/plain-words";
import { requireUser } from "@/lib/guard";
import { getThought, isBookmarked } from "@/lib/store";
import { themeById } from "@/lib/themes";

export const dynamic = "force-dynamic";

export default async function ThoughtPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const thought = await getThought(slug);
  if (!thought) notFound();
  const saved = await isBookmarked(user.id, "thought", thought.id);
  const deeper = thought.goDeeper;
  return (
    <article className="page">
      <p className="kicker">{themeById(thought.theme)?.name} · {thought.subtopic}</p>
      <h1 className="pull">{thought.text}</h1>
      <p className="attribution">{thought.attribution || "Mind Capital"}{thought.sourceDetail ? ` — ${thought.sourceDetail}` : ""}</p>
      <div style={{ marginTop: "1rem" }}><Verification quoteType={thought.quoteType} certainty={thought.certainty} status={thought.verificationStatus} /></div>
      <hr className="rule" />
      <p className="kicker">Perspective</p>
      <p>{thought.perspective}</p>
      <p className="question">{thought.question}</p>
      {thought.angles.length ? (
        <div className="stack" style={{ marginTop: "1rem" }}>
          {thought.angles.map((angle) => (
            <section key={angle.id} className="panel">
              <p className="kicker">{angle.label}</p>
              <p>{angle.perspective}</p>
              <p className="question">{angle.question}</p>
            </section>
          ))}
        </div>
      ) : null}
      <div className="row" style={{ marginTop: "1rem" }}>
        <form action={bookmarkAction}>
          <input type="hidden" name="contentType" value="thought" />
          <input type="hidden" name="contentId" value={thought.id} />
          <button className="btn" type="submit">{saved ? "Saved" : "Save"}</button>
        </form>
        <Link className="btn" href={`/mentor?thought=${thought.id}`}>Discuss</Link>
        {thought.thinkerSlug ? <Link className="btn" href={`/thinkers/${thought.thinkerSlug}`}>Thinker</Link> : null}
      </div>
      <div className="deeper-body">
        <PlainWords plain={thought.plainWords} />
        <section><h3>Origin</h3><p>{deeper.origin}</p></section>
        <section><h3>Theory</h3><p>{deeper.theory}</p></section>
        <section><h3>Business</h3><p>{deeper.businessExample}</p></section>
        <section><h3>Personal life</h3><p>{deeper.personalExample}</p></section>
        <section><h3>Case</h3><p>{deeper.caseStudy}</p></section>
        <section><h3>Opposing view</h3><p>{deeper.opposing}</p></section>
        <section><h3>Limits</h3><p>{deeper.limitations}</p></section>
        <Sources sources={deeper.sources} />
      </div>
    </article>
  );
}
