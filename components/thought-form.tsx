"use client";

import { useActionState } from "react";
import { saveThoughtAction } from "@/app/actions";
import type { ActionState } from "@/lib/action-state";
import { THEMES } from "@/lib/themes";

export function ThoughtForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveThoughtAction, {});
  return (
    <form action={action} className="stack">
      {state.error ? <p className="notice" role="alert">{state.error}</p> : null}
      <label>Slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label>
      <label>Theme<select name="theme">{THEMES.map((theme) => <option key={theme.id} value={theme.id}>{theme.name}</option>)}</select></label>
      <label>Subtopic<input name="subtopic" required /></label>
      <label>Difficulty<select name="difficulty"><option>foundational</option><option>intermediate</option><option>advanced</option></select></label>
      <label>Kind<select name="quoteType"><option value="original_observation">Original observation</option><option value="principle">Sourced principle</option><option value="paraphrase">Paraphrase</option><option value="direct">Direct quotation</option></select></label>
      <label>Text<textarea name="text" required /></label>
      <label>Attribution<input name="attribution" /></label>
      <label>Source detail<input name="sourceDetail" /></label>
      <label>Certainty<select name="certainty"><option value="not_applicable">Not a quotation</option><option value="verified">Verified</option><option value="probable">Probable</option><option value="uncertain">Uncertain</option></select></label>
      <label>Perspective<textarea name="perspective" required /></label>
      <label>Question<textarea name="question" required /></label>
      <label>Verification<select name="verificationStatus"><option value="needs_review">Needs review</option><option value="verified">Verified</option></select></label>
      {["origin", "aboutThinker", "theory", "businessExample", "personalExample", "caseStudy", "opposing", "limitations"].map((name) => (
        <label key={name}>{name}<textarea name={name} required /></label>
      ))}
      <label>Applications, one per line<textarea name="applications" required /></label>
      <label>Reading title<input name="readingTitle" required /></label>
      <label>Reading author<input name="readingAuthor" required /></label>
      <label>Source label<input name="sourceLabel" required /></label>
      <button className="btn-primary" disabled={pending} type="submit">Save to the library</button>
    </form>
  );
}
