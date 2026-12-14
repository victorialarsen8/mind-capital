import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { listThoughts } from "@/lib/store";
import { THEMES, themeById } from "@/lib/themes";

export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string; theme?: string }> }) {
  await requireUser();
  const params = await searchParams;
  const thoughts = await listThoughts({ q: params.q, theme: params.theme });
  return (
    <div className="page page-wide">
      <LibraryNav />
      <PageTitle kicker="Library" title="Themes">
        The rotation moves across strategy, wealth, power, curiosity, behaviour, philosophy, judgment, and the wider world. Interests shape the mix. They do not cage it.
      </PageTitle>
      <SearchForm placeholder="Search thoughts, names, ideas" value={params.q} />
      <div className="cards" style={{ margin: "1.2rem 0" }}>
        {THEMES.map((theme) => (
          <Link className="card" key={theme.id} href={`/explore?theme=${theme.id}`}>
            <p className="kicker">{theme.name}</p>
            <p className="small">{theme.blurb}</p>
            <p className="small muted">{theme.subtopics.join(" · ")}</p>
          </Link>
        ))}
      </div>
      {params.theme ? <p className="kicker">{themeById(params.theme)?.name}</p> : null}
      <div className="stack">
        {thoughts.map((thought) => (
          <Link key={thought.id} href={`/thoughts/${thought.slug}`} className="card">
            <p className="kicker">{themeById(thought.theme)?.name} · {thought.subtopic}</p>
            <h2>{thought.text}</h2>
            <p className="small muted">{thought.attribution || "Original observation"}</p>
          </Link>
        ))}
        {thoughts.length === 0 ? <p>Nothing in the library matches that search.</p> : null}
      </div>
    </div>
  );
}
