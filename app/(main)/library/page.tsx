import Link from "next/link";
import { createListAction } from "@/app/actions";
import { PageTitle, SearchForm } from "@/components/bits";
import { LibraryNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { listBooks, listReadingLists, listReadingProgress } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { q } = await searchParams;
  const books = await listBooks(q);
  const progress = new Map((await listReadingProgress(user.id)).map((item) => [item.bookId, item.status]));
  const lists = await listReadingLists(user.id);
  return (
    <div className="page page-wide">
      <LibraryNav />
      <PageTitle kicker="Library" title="Books">
        Summaries are written for this library. They are not reproductions of the books.
      </PageTitle>
      <SearchForm placeholder="Search titles, authors, ideas" value={q} />
      <form action={createListAction} className="row" style={{ margin: "1rem 0" }}>
        <label style={{ flex: 1 }}>New reading list<input name="name" type="text" placeholder="Capital allocation" /></label>
        <button className="btn" type="submit">Create list</button>
      </form>
      {lists.length ? <p className="small muted">Your lists: {lists.map((list) => list.name).join(" · ")}</p> : null}
      <div className="cards" style={{ marginTop: "1rem" }}>
        {books.map((book) => (
          <Link key={book.id} href={`/library/${book.slug}`} className="card">
            <p className="kicker">{book.year} · {book.difficulty}</p>
            <h2>{book.title}</h2>
            <p className="small">{book.authors}</p>
            {progress.get(book.id) ? <p className="small muted">{progress.get(book.id)?.replace("_", " ")}</p> : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
