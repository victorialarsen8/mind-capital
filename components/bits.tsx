import type { ReactNode } from "react";
import { certaintyLabel, quoteLabel, verificationLabel } from "@/lib/labels";

export function Sources({ sources }: { sources: { label: string; detail: string; url?: string }[] }) {
  if (!sources?.length) return null;
  return (
    <div>
      <h3>Sources and references</h3>
      <ul className="source-list">
        {sources.map((source) => (
          <li key={`${source.label}-${source.detail}`}>
            <strong style={{ color: "var(--ink)" }}>{source.label}. </strong>
            {source.detail}
            {source.url ? (
              <>
                {" "}
                <a href={source.url} target="_blank" rel="noreferrer">Open the cited text</a>
              </>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Verification({ quoteType, certainty, status }: { quoteType: string; certainty: string; status: string }) {
  const banner = verificationLabel(status);
  return (
    <div className="stack">
      <div className="row">
        <span className="badge">{quoteLabel(quoteType)}</span>
        <span className="badge">{certaintyLabel(certainty)}</span>
      </div>
      {banner ? <div className="notice"><strong>Needs verification. </strong>{banner}</div> : null}
    </div>
  );
}

export function SearchForm({ placeholder, value }: { placeholder: string; value?: string }) {
  return (
    <form className="row" method="get">
      <label style={{ flex: 1 }}>
        Search
        <input type="search" name="q" defaultValue={value} placeholder={placeholder} />
      </label>
      <button className="btn" type="submit">Search</button>
    </form>
  );
}

export function PageTitle({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <header className="stack" style={{ marginBottom: "1.4rem" }}>
      <p className="kicker">{kicker}</p>
      <h1 className="serif" style={{ fontSize: "clamp(2.2rem, 5vw, 3.4rem)", lineHeight: 0.98, margin: 0, fontWeight: 560 }}>{title}</h1>
      {children ? <div className="muted">{children}</div> : null}
    </header>
  );
}
