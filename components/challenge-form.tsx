"use client";

import { useActionState } from "react";
import { challengeAction } from "@/app/actions";
import type { ActionState } from "@/lib/action-state";

export function ChallengeForm({
  challengeId,
  kind,
  options,
  existing,
}: {
  challengeId: string;
  kind: string;
  options: { id: string; label: string; consequences: string; alternatives: string }[];
  existing: { id: string; choiceId: string; reflection: string; revealed: boolean } | null;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(challengeAction, {});
  const revealed = Boolean(existing?.revealed);
  const chosen = options.find((option) => option.id === existing?.choiceId);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="challengeId" value={challengeId} />
      {state.error ? <p className="notice" role="alert">{state.error}</p> : null}
      {kind === "case" ? (
        <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack">
          <legend className="kicker">Decide first</legend>
          {options.map((option) => (
            <label key={option.id} className="check">
              <input type="radio" name="choiceId" value={option.id} defaultChecked={existing?.choiceId === option.id} disabled={revealed} required />
              {option.label}
            </label>
          ))}
        </fieldset>
      ) : null}
      <label>Your reasoning<textarea name="reflection" defaultValue={existing?.reflection || ""} /></label>
      <button className="btn-primary" disabled={pending} type="submit">{revealed ? "Update your note" : kind === "case" ? "Commit, then read the consequences" : "Save reflection"}</button>
      {revealed && chosen ? (
        <div className="stack">
          <section className="panel"><h2 className="serif">One reading of the consequences</h2><p>{chosen.consequences}</p></section>
          <section className="panel"><h2 className="serif">Another approach</h2><p>{chosen.alternatives}</p></section>
          <p className="small muted">The other paths are not marked wrong. They name different costs.</p>
          {options.filter((option) => option.id !== chosen.id).map((option) => (
            <section key={option.id} className="panel">
              <h3 className="serif">{option.label}</h3>
              <p>{option.consequences}</p>
              <p className="small muted">{option.alternatives}</p>
            </section>
          ))}
        </div>
      ) : null}
    </form>
  );
}
