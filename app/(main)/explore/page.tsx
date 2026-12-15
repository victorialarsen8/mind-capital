import Link from "next/link";
import { PageTitle, SearchForm } from "@/components/bits";
import { PlainWords } from "@/components/plain-words";
import { Elsewhere, EmptySearch } from "@/components/search-form";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { elsewhere, matchesQuery } from "@/lib/library-search";
import { shelfHitCounts } from "@/lib/shelf-hits";
import { listThoughts } from "@/lib/store";
import { THEMES, themeById } from "@/lib/themes";

export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string; theme?: string }> }) {
  await requireUser();
  const params = await searchParams;
  const q = params.q || "";
  const themes = THEMES.filter((theme) => matchesQuery([theme.name, theme.blurb, theme.subtopics], q));
  const thoughts = params.theme ? await listThoughts({ q: q || undefined, theme: params.theme }) : [];
  const links = elsewhere("themes", await shelfHitCounts(q), q);
  return (
    <div className="page page-wide">
      <LibraryNav />
      <PageTitle kicker="Library" title="Themes">
        The rotation moves across strategy, wealth, power, curiosity, behaviour, philosophy, judgment, and the wider world. Interests shape the mix. They do not cage it.
      </PageTitle>
      <SearchForm placeholder="Search themes" value={q} />
      <Elsewhere links={links} />
      <EmptySearch show={Boolean(q.trim()) && themes.length === 0 && thoughts.length === 0} />
      <div className="cards" style={{ margin: "1.2rem 0" }}>
        {themes.map((theme) => (
          <Link className="card" key={theme.id} href={q.trim() ? `/explore?theme=${theme.id}&q=${encodeURIComponent(q.trim())}` : `/explore?theme=${theme.id}`}>
            <p className="kicker">{theme.name}</p>
            <p className="small">{theme.blurb}</p>
            <p className="small muted">{theme.subtopics.join(" · ")}</p>
          </Link>
        ))}
      </div>
      {params.theme ? (
        <>
          <p className="kicker">{themeById(params.theme)?.name}</p>
          <PlainWords plain={themeById(params.theme)?.plainWords} />
        </>
      ) : null}
      {thoughts.length ? (
        <div className="stack">
          {thoughts.map((thought) => (
            <Link key={thought.id} href={`/thoughts/${thought.slug}`} className="card">
              <p className="kicker">{themeById(thought.theme)?.name} · {thought.subtopic}</p>
              <h2>{thought.text}</h2>
              <p className="small muted">{thought.attribution || "Original observation"}</p>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
