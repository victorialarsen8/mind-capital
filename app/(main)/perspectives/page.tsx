import Link from "next/link";
import { PageTitle } from "@/components/bits";
import { FlipCard } from "@/components/flip-card";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { listContrasts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PerspectivesPage() {
  await requireUser();
  const items = await listContrasts();
  return (
    <div className="page">
      <LibraryNav />
      <PageTitle kicker="Library" title="Perspectives">
        Two serious positions, their merits and their limits. The conclusion is yours.
      </PageTitle>
      <div className="preview-grid">
        {items.map((item) => (
          <FlipCard
            key={item.id}
            compact
            label={item.title}
            front={<h2 className="serif preview-title">{item.title}</h2>}
            back={
              <>
                <p className="small">{item.sideATitle} and {item.sideBTitle}. Each has merits and a limit. The conclusion is yours.</p>
                <p><Link className="text-link" href={`/perspectives/${item.slug}`}>Hold both</Link></p>
              </>
            }
          />
        ))}
      </div>
    </div>
  );
}
