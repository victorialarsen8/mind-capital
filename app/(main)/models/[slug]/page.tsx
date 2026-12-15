import Link from "next/link";
import { notFound } from "next/navigation";
import { bookmarkAction } from "@/app/actions";
import { Sources } from "@/components/bits";
import { PlainWords } from "@/components/plain-words";
import { ExerciseForm } from "@/components/exercise-form";
import { requireUser } from "@/lib/guard";
import { getModel, getModelResponse, isBookmarked } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const model = await getModel(slug);
  if (!model) notFound();
  const saved = await isBookmarked(user.id, "model", model.id);
  const response = await getModelResponse(user.id, model.id);
  return (
    <article className="page">
      <p className="kicker">Mental model</p>
      <h1 className="serif" style={{ fontSize: "3rem", margin: "0 0 1rem" }}>{model.name}</h1>
      <form action={bookmarkAction}><input type="hidden" name="contentType" value="model" /><input type="hidden" name="contentId" value={model.id} /><button className="btn" type="submit">{saved ? "Saved" : "Save"}</button></form>
      <PlainWords plain={model.plainWords} />
      <section><h2 className="serif">Meaning</h2><p>{model.meaning}</p></section>
      <section><h2 className="serif">Why it matters</h2><p>{model.whyItMatters}</p></section>
      <div className="split">
        <section className="panel"><h2 className="serif">When to use it</h2><p>{model.whenToUse}</p></section>
        <section className="panel"><h2 className="serif">When it misleads</h2><p>{model.whenMisleading}</p></section>
      </div>
      <section><h2 className="serif">Business example</h2><p>{model.businessExample}</p></section>
      <section><h2 className="serif">Personal example</h2><p>{model.personalExample}</p></section>
      <section className="panel"><h2 className="serif">Exercise</h2><ExerciseForm modelId={model.id} prompt={model.exercisePrompt} steps={model.exerciseSteps} initial={response} /></section>
      {model.relatedSlugs.length ? <p className="small">Related: {model.relatedSlugs.map((item) => <Link key={item} href={`/models/${item}`}> {item.replaceAll("-", " ")}</Link>)}</p> : null}
      <Sources sources={model.sources} />
    </article>
  );
}
