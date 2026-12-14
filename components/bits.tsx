import type { ReactNode } from "react";
import { certaintyLabel, quoteLabel, verificationLabel } from "@/lib/labels";

export function Sources({ sources, heading = "Sources and references" }: { sources: { label: string; detail: string; url?: string }[]; heading?: string | null }) {
  if (!sources?.length) return null;
  return (
    <div>
      {heading ? <h3>{heading}</h3> : null}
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

export function Verification({ quoteType, certainty, status, source }: { quoteType: string; certainty: string; status: string; source?: string }) {
  const banner = verificationLabel(status);
  return (
    <details className="source-note">
      <summary>Source</summary>
      <p>{quoteLabel(quoteType)}. {certaintyLabel(certainty)}.</p>
      {source ? <p>{source}</p> : null}
      {banner ? <p>{banner}</p> : null}
    </details>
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
    <header className="stack page-head">
      <p className="kicker">{kicker}</p>
      <h1 className="serif page-title">{title}</h1>
      {children ? <div className="muted">{children}</div> : null}
    </header>
  );
}
