import Link from "next/link";
import { notFound } from "next/navigation";
import { addToListAction, bookmarkAction, readingAction } from "@/app/actions";
import { Sources } from "@/components/bits";
import { PlainWords } from "@/components/plain-words";
import { requireUser } from "@/lib/guard";
import { getBook, isBookmarked, listReadingLists, listReadingProgress } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) notFound();
  const progress = (await listReadingProgress(user.id)).find((item) => item.bookId === book.id);
  const lists = await listReadingLists(user.id);
  const saved = await isBookmarked(user.id, "book", book.id);
  return (
    <article className="page">
      <p className="kicker">{book.domains.join(" · ")} · {book.difficulty}</p>
      <h1 className="serif" style={{ fontSize: "3rem", margin: 0 }}>{book.title}</h1>
      <p className="muted">{book.authors} · {book.year} · {book.publisher}</p>
      <p><a href={book.publisherUrl} target="_blank" rel="noreferrer">Publisher or record</a></p>
      <div className="row">
        <form action={bookmarkAction}><input type="hidden" name="contentType" value="book" /><input type="hidden" name="contentId" value={book.id} /><button className="btn" type="submit">{saved ? "Saved" : "Save"}</button></form>
      </div>
      <form action={readingAction} className="row">
        <input type="hidden" name="bookId" value={book.id} />
        <label>Status
          <select name="status" defaultValue={progress?.status || "to_read"}>
            <option value="to_read">To read</option>
            <option value="reading">Reading</option>
            <option value="finished">Finished</option>
            <option value="paused">Paused</option>
          </select>
        </label>
        <label style={{ flex: 1 }}>Note<input name="note" type="text" defaultValue={progress?.note || ""} /></label>
        <button className="btn" type="submit">Update progress</button>
      </form>
      {lists.length ? (
        <form action={addToListAction} className="row">
          <input type="hidden" name="bookId" value={book.id} />
          <label>Add to a list
            <select name="listId">{lists.map((list) => <option key={list.id} value={list.id}>{list.name}</option>)}</select>
          </label>
          <button className="btn" type="submit">Add</button>
        </form>
      ) : null}
      <PlainWords plain={book.plainWords} />
      <h2 className="serif">Summary</h2>
      <p>{book.summary}</p>
      <h2 className="serif">Key principles</h2>
      <ul>{book.principles.map((item) => <li key={item}>{item}</li>)}</ul>
      <h2 className="serif">Applications</h2>
      <ul>{book.applications.map((item) => <li key={item}>{item}</li>)}</ul>
      <h2 className="serif">Critiques</h2>
      <p>{book.critiques}</p>
      <p className="small">Thinkers: {book.relatedThinkers.map((slug) => <Link key={slug} href={`/thinkers/${slug}`}>{slug.replaceAll("-", " ")} </Link>)}</p>
      <p className="small">Models: {book.relatedModels.map((slug) => <Link key={slug} href={`/models/${slug}`}>{slug.replaceAll("-", " ")} </Link>)}</p>
      <Sources sources={book.sources} />
    </article>
  );
}
