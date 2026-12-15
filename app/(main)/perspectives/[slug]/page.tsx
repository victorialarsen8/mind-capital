import { notFound } from "next/navigation";
import { bookmarkAction } from "@/app/actions";
import { Sources } from "@/components/bits";
import { PlainWords } from "@/components/plain-words";
import { ConclusionForm } from "@/components/conclusion-form";
import { requireUser } from "@/lib/guard";
import { getConclusion, getContrast, isBookmarked } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ContrastPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const item = await getContrast(slug);
  if (!item) notFound();
  const saved = await isBookmarked(user.id, "contrast", item.id);
  const conclusion = await getConclusion(user.id, item.id);
  return (
    <article className="page">
      <p className="kicker">Contrasting perspectives</p>
      <h1 className="serif" style={{ fontSize: "2.8rem", marginTop: 0 }}>{item.title}</h1>
      <form action={bookmarkAction}><input type="hidden" name="contentType" value="contrast" /><input type="hidden" name="contentId" value={item.id} /><button className="btn" type="submit">{saved ? "Saved" : "Save"}</button></form>
      <PlainWords plain={item.plainWords} />
      <div className="split" style={{ marginTop: "1rem" }}>
        <section className="panel">
          <h2 className="serif">{item.sideATitle}</h2>
          <p>{item.sideABody}</p>
          <p><strong>Merits. </strong>{item.sideAMerits}</p>
          <p><strong>Limits. </strong>{item.sideALimits}</p>
          <p className="small muted">{item.thinkersA.join(", ")}</p>
        </section>
        <section className="panel">
          <h2 className="serif">{item.sideBTitle}</h2>
          <p>{item.sideBBody}</p>
          <p><strong>Merits. </strong>{item.sideBMerits}</p>
          <p><strong>Limits. </strong>{item.sideBLimits}</p>
          <p className="small muted">{item.thinkersB.join(", ")}</p>
        </section>
      </div>
      <p className="question">{item.prompt}</p>
      <ConclusionForm contrastId={item.id} initial={conclusion} />
      <Sources sources={item.sources} />
    </article>
  );
}
