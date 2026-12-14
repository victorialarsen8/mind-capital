import Link from "next/link";
import { PageTitle } from "@/components/bits";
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
      <div className="stack">
        {items.map((item) => (
          <Link key={item.id} href={`/perspectives/${item.slug}`} className="card">
            <h2>{item.title}</h2>
            <p className="small muted">{item.sideATitle} / {item.sideBTitle}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
