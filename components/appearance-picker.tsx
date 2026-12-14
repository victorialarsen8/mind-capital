"use client";

import { useState } from "react";
import { setAppearanceAction } from "@/app/actions";
import { CardMark, lookStyle, type CardLook } from "@/components/today-card";

export function AppearancePicker({
  themes,
  current,
  quote,
  attribution,
  edition,
  dateLabel,
}: {
  themes: (CardLook & { description: string })[];
  current: string;
  quote: string;
  attribution: string;
  edition: string;
  dateLabel: string;
}) {
  const [selected, setSelected] = useState(current);
  const look = themes.find((theme) => theme.id === selected) ?? themes[0];
  const tokens = look.light;
  return (
    <form action={setAppearanceAction} className="stack">
      <input type="hidden" name="cardTheme" value={selected} />
      <div className="themed-ground" style={{ ...lookStyle(tokens), minHeight: 0, padding: "1.2rem" }}>
        {look.artwork ? <img className="atmosphere" src={look.artwork} alt="" /> : null}
        <article className={`preview-card ornament-${look.ornament}`} style={{ position: "relative", zIndex: 1, maxWidth: 420 }}>
          {look.ornament === "greek-key" ? <div className="meander" /> : null}
          <p className="author-caps" style={{ color: "var(--card-front-muted)" }}>{edition} · {dateLabel}</p>
          <p>{quote}</p>
          <CardMark ornament={look.ornament} />
          <p className="author-caps">{attribution}</p>
          {look.ornament === "greek-key" ? <img className="laurel" src="/appearance/laurel.svg" alt="" /> : null}
        </article>
      </div>
      <div className="widget-preview" style={lookStyle(tokens)}>
        <p className="widget-kicker">Mind Capital</p>
        <p className="widget-quote">{quote}</p>
        <p className="author-caps">{attribution}</p>
      </div>
      <p className="small muted">The home-screen widget uses this face. On iPhone or Android, touch and hold the home screen, choose Widgets, and add Mind Capital. A daily reminder, if you want one, is chosen with the delivery time in settings.</p>
      <div className="appearance-grid">
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className="appearance-option"
            aria-pressed={theme.id === selected}
            onClick={() => setSelected(theme.id)}
          >
            <span className="preview-card" style={lookStyle(theme.light)}>
              <span className="author-caps">{theme.name}</span>
              <span style={{ fontFamily: "var(--font-serif)", fontSize: "1.05rem" }}>{quote.slice(0, 72)}</span>
            </span>
            <span className="small muted">{theme.description}</span>
          </button>
        ))}
      </div>
      <button className="btn-primary" type="submit">Save appearance</button>
    </form>
  );
}
