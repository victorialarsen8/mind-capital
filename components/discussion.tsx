"use client";

import { useEffect, useState } from "react";
import { Portrait } from "@/components/portrait";
import { relativeTime } from "@/lib/moderation";

type Post = {
  id: string;
  userId: string;
  name: string;
  hasPhoto: boolean;
  body: string;
  createdAt: string;
  updatedAt: string;
  mine: boolean;
};

export function Discussion({ thoughtId, localDate, label = "Today's discussion" }: { thoughtId: string; localDate: string; label?: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [reporting, setReporting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  async function load() {
    const response = await fetch(`/api/discussion?thoughtId=${encodeURIComponent(thoughtId)}&date=${encodeURIComponent(localDate)}`);
    if (!response.ok) return;
    const data = (await response.json()) as { posts: Post[] };
    setPosts(data.posts);
  }

  useEffect(() => {
    let cancel = false;
    fetch(`/api/discussion?thoughtId=${encodeURIComponent(thoughtId)}&date=${encodeURIComponent(localDate)}`)
      .then((response) => response.json())
      .then((data: { posts?: Post[] }) => {
        if (!cancel) setPosts(data.posts || []);
      })
      .catch(() => undefined);
    return () => {
      cancel = true;
    };
  }, [thoughtId, localDate]);

  async function send() {
    setNote("");
    const response = await fetch("/api/discussion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ thoughtId, localDate, body: draft }),
    });
    const data = (await response.json()) as { error?: string; posts?: Post[] };
    if (!response.ok) {
      setNote(data.error || "That note could not be posted.");
      return;
    }
    setDraft("");
    setPosts(data.posts || []);
  }

  async function saveEdit(id: string) {
    const response = await fetch(`/api/discussion/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: editBody }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setNote(data.error || "That note could not be changed.");
      return;
    }
    setEditing(null);
    await load();
  }

  async function remove(id: string) {
    await fetch(`/api/discussion/${id}`, { method: "DELETE" });
    setOpenMenu(null);
    await load();
  }

  async function report(id: string) {
    const response = await fetch(`/api/discussion/${id}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setNote(data.error || "That report could not be sent.");
      return;
    }
    setReporting(null);
    setReason("");
    setOpenMenu(null);
    setNote("Reported.");
  }

  async function block(userId: string) {
    await fetch("/api/discussion/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setOpenMenu(null);
    await load();
  }

  return (
    <section className="discussion" id="discussion">
      <p className="kicker">{label}</p>
      {posts.length === 0 ? <p className="small muted">No notes yet.</p> : null}
      <ol>
        {posts.map((post) => (
          <li key={post.id}>
            <Portrait name={post.name} src={post.hasPhoto ? `/api/avatar/${post.userId}` : null} size={32} />
            <div>
              <p className="discussion-by">
                <span>{post.name}</span>
                <time dateTime={post.createdAt}>{relativeTime(post.createdAt)}</time>
                {post.updatedAt !== post.createdAt ? <span className="muted">Edited</span> : null}
              </p>
              {editing === post.id ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    void saveEdit(post.id);
                  }}
                >
                  <textarea value={editBody} maxLength={1000} onChange={(event) => setEditBody(event.target.value)} />
                  <button className="text-link" type="submit">Save</button>
                  <button className="text-link" type="button" onClick={() => setEditing(null)}>Cancel</button>
                </form>
              ) : (
                <p className="discussion-body">{post.body}</p>
              )}
              {reporting === post.id ? (
                <form
                  className="discussion-report"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void report(post.id);
                  }}
                >
                  <input value={reason} maxLength={200} placeholder="Reason" onChange={(event) => setReason(event.target.value)} />
                  <button className="text-link" type="submit">Send</button>
                </form>
              ) : null}
            </div>
            <div className="post-menu">
              <button type="button" aria-label="Note actions" aria-expanded={openMenu === post.id} onClick={() => setOpenMenu(openMenu === post.id ? null : post.id)}>…</button>
              {openMenu === post.id ? (
                <div className="post-menu-panel">
                  {post.mine ? (
                    <>
                      <button type="button" onClick={() => { setEditing(post.id); setEditBody(post.body); setOpenMenu(null); }}>Edit</button>
                      <button type="button" onClick={() => void remove(post.id)}>Delete</button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => { setReporting(post.id); setOpenMenu(null); }}>Report</button>
                      <button type="button" onClick={() => void block(post.userId)}>Block</button>
                    </>
                  )}
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      <form
        className="discussion-compose"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label>
          A note
          <textarea value={draft} maxLength={1000} rows={3} onChange={(event) => setDraft(event.target.value)} />
        </label>
        <button className="btn" type="submit">Post</button>
        {note ? <p className="small">{note}</p> : null}
      </form>
    </section>
  );
}
