import Link from "next/link";
import { createListAction } from "@/app/actions";
import { PageTitle, SearchForm } from "@/components/bits";
import { Elsewhere, EmptySearch, MoreLink } from "@/components/search-form";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { arrangeLibrary, interestMatch } from "@/lib/library-order";
import { elsewhere, matchesQuery, visiblePage } from "@/lib/library-search";
import { shelfHitCounts } from "@/lib/shelf-hits";
import { listBooks, listReadingLists, listReadingProgress } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const user = await requireUser();
  const { q = "", page } = await searchParams;
  const books = arrangeLibrary(
    (await listBooks()).filter((book) => matchesQuery([book.title, book.authors, book.summary, book.domains], q)),
    (book) => (interestMatch(user.profile.interests, book.domains) ? 2 : 0) + (book.difficulty === user.profile.difficulty ? 1 : 0),
  );
  const view = visiblePage(books, page);
  const links = elsewhere("books", await shelfHitCounts(q), q);
  const progress = new Map((await listReadingProgress(user.id)).map((item) => [item.bookId, item.status]));
  const lists = await listReadingLists(user.id);
  return (
    <div className="page page-wide">
      <LibraryNav />
      <PageTitle kicker="Library" title="Books">
        Summaries are written for this library. They are not reproductions of the books.
      </PageTitle>
      <SearchForm placeholder="Search titles, authors, ideas" value={q} />
      <Elsewhere links={links} />
      <EmptySearch show={Boolean(q.trim()) && books.length === 0} />
      <form action={createListAction} className="row" style={{ margin: "1rem 0" }}>
        <label style={{ flex: 1 }}>New reading list<input name="name" type="text" placeholder="Capital allocation" /></label>
        <button className="btn" type="submit">Create list</button>
      </form>
      {lists.length ? <p className="small muted">Your lists: {lists.map((list) => list.name).join(" · ")}</p> : null}
      <div className="cards" style={{ marginTop: "1rem" }}>
        {view.items.map((book) => (
          <Link key={book.id} href={`/library/${book.slug}`} className="card">
            <p className="kicker">{book.year} · {book.difficulty}</p>
            <h2>{book.title}</h2>
            <p className="small">{book.authors}</p>
            {progress.get(book.id) ? <p className="small muted">{progress.get(book.id)?.replace("_", " ")}</p> : null}
          </Link>
        ))}
      </div>
      <MoreLink shown={view.items.length} total={view.total} q={q} page={view.page} />
    </div>
  );
}
