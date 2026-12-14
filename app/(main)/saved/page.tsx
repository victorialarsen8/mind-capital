import Link from "next/link";
import { createCollectionAction, moveBookmarkAction } from "@/app/actions";
import { PageTitle } from "@/components/bits";
import { MemberNav } from "@/components/section-nav";
import { requireUser } from "@/lib/guard";
import { getBook, getContrast, getModel, getThinker, getThought, listBookmarks, listCollections } from "@/lib/store";

export const dynamic = "force-dynamic";

const HREF: Record<string, (id: string) => string> = {
  thought: (id) => `/thoughts/${id}`,
  thinker: (id) => `/thinkers/${id}`,
  model: (id) => `/models/${id}`,
  book: (id) => `/library/${id}`,
  contrast: (id) => `/perspectives/${id}`,
};

export default async function SavedPage() {
  const user = await requireUser();
  const bookmarks = await listBookmarks(user.id);
  const collections = await listCollections(user.id);
  const resolved = [];
  for (const bookmark of bookmarks) {
    let title = bookmark.contentId;
    if (bookmark.contentType === "thought") title = (await getThought(bookmark.contentId))?.text.slice(0, 90) || title;
    if (bookmark.contentType === "thinker") title = (await getThinker(bookmark.contentId))?.name || title;
    if (bookmark.contentType === "model") title = (await getModel(bookmark.contentId))?.name || title;
    if (bookmark.contentType === "book") title = (await getBook(bookmark.contentId))?.title || title;
    if (bookmark.contentType === "contrast") title = (await getContrast(bookmark.contentId))?.title || title;
    resolved.push({ ...bookmark, title, href: (HREF[bookmark.contentType] || ((id: string) => id))(bookmark.contentId) });
  }
  return (
    <div className="page">
      <MemberNav />
      <PageTitle kicker="Membership" title="Saved" />
      <form action={createCollectionAction} className="row">
        <label style={{ flex: 1 }}>New collection<input name="name" type="text" /></label>
        <button className="btn" type="submit">Create</button>
      </form>
      <div className="stack" style={{ marginTop: "1rem" }}>
        {resolved.map((item) => (
          <article key={item.id} className="card">
            <p className="kicker">{item.contentType}{item.collectionId ? ` · ${collections.find((collection) => collection.id === item.collectionId)?.name}` : ""}</p>
            <h2><Link href={item.href}>{item.title}</Link></h2>
            <form action={moveBookmarkAction} className="row">
              <input type="hidden" name="bookmarkId" value={item.id} />
              <select name="collectionId" defaultValue={item.collectionId || ""}>
                <option value="">No collection</option>
                {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
              </select>
              <button className="btn" type="submit">Move</button>
            </form>
          </article>
        ))}
        {resolved.length === 0 ? <p>Nothing saved yet. Use Save on a thought, thinker, model, book, or contrast.</p> : null}
      </div>
    </div>
  );
}
