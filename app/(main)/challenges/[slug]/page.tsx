import { notFound } from "next/navigation";
import { ChallengeForm } from "@/components/challenge-form";
import { PlainWords } from "@/components/plain-words";
import { requireUser } from "@/lib/guard";
import { getChallenge, latestChallengeResponse } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ChallengePage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const challenge = await getChallenge(slug);
  if (!challenge) notFound();
  const existing = await latestChallengeResponse(user.id, challenge.id);
  const hideOutcomes = !existing?.revealed;
  return (
    <article className="page">
      <p className="kicker">{challenge.kind === "case" ? "Case" : "Reflection"} · {challenge.cadence}</p>
      <h1 className="serif" style={{ fontSize: "2.8rem", marginTop: 0 }}>{challenge.title}</h1>
      <PlainWords plain={challenge.plainWords} />
      <p>{challenge.prompt}</p>
      {challenge.body ? <p>{challenge.body}</p> : null}
      <ChallengeForm
        challengeId={challenge.id}
        kind={challenge.kind}
        existing={existing}
        options={challenge.options.map((option) => ({
          id: option.id,
          label: option.label,
          consequences: hideOutcomes ? "" : option.consequences,
          alternatives: hideOutcomes ? "" : option.alternatives,
        }))}
      />
    </article>
  );
}
