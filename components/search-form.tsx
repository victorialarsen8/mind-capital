"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SearchForm({ placeholder, value = "" }: { placeholder: string; value?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(value);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setQ(value);
  }, [value]);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  function write(next: string, immediate = false) {
    if (timer.current) window.clearTimeout(timer.current);
    const run = () => {
      const search = new URLSearchParams(params.toString());
      const trimmed = next.trim();
      if (trimmed) search.set("q", trimmed);
      else search.delete("q");
      search.delete("page");
      const href = search.toString() ? `${pathname}?${search}` : pathname;
      router.replace(href, { scroll: false });
    };
    if (immediate) run();
    else timer.current = window.setTimeout(run, 160);
  }

  return (
    <form
      className="row search-row"
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        write(q, true);
      }}
    >
      <label style={{ flex: 1 }}>
        Search
        <span className="search-field">
          <input
            type="search"
            name="q"
            value={q}
            placeholder={placeholder}
            onChange={(event) => {
              setQ(event.target.value);
              write(event.target.value);
            }}
          />
          {q ? (
            <button
              className="search-clear"
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQ("");
                write("", true);
              }}
            >
              ×
            </button>
          ) : null}
        </span>
      </label>
      <button className="btn" type="submit">Search</button>
    </form>
  );
}

export function MoreLink({ shown, total, q, page }: { shown: number; total: number; q: string; page: number }) {
  if (shown >= total) return null;
  const search = new URLSearchParams();
  if (q.trim()) search.set("q", q.trim());
  search.set("page", String(page + 1));
  return <p className="more-row"><a className="text-link" href={`?${search}`}>More</a></p>;
}

export function EmptySearch({ show }: { show: boolean }) {
  if (!show) return null;
  return <p className="empty-search">No matches</p>;
}

export function Elsewhere({ links }: { links: { href: string; label: string }[] }) {
  if (!links.length) return null;
  return (
    <p className="small muted shelf-else">
      Also in {links.map((link, index) => (
        <span key={link.href}>
          {index ? " · " : null}
          <a className="text-link" href={link.href}>{link.label}</a>
        </span>
      ))}
    </p>
  );
}
