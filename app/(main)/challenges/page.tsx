import Link from "next/link";
import { PageTitle } from "@/components/bits";
import { requireUser } from "@/lib/guard";
import { listChallenges } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ChallengesPage() {
  await requireUser();
  const challenges = await listChallenges();
  return (
    <div className="page">
      <PageTitle kicker="Optional" title="Intellectual Challenges">
        Cases ask you to decide before you see consequences. None of them has a single correct answer.
      </PageTitle>
      <div className="stack">
        {challenges.map((item) => (
          <Link key={item.id} href={`/challenges/${item.slug}`} className="card">
            <p className="kicker">{item.kind === "case" ? "Case" : "Reflection"} · {item.cadence}</p>
            <h2>{item.title}</h2>
            <p className="small">{item.prompt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
