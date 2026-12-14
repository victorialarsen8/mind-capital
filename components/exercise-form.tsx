"use client";

import { useActionState } from "react";
import { modelExerciseAction } from "@/app/actions";
import type { ActionState } from "@/lib/action-state";

export function ExerciseForm({ modelId, prompt, steps, initial }: { modelId: string; prompt: string; steps: string[]; initial: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(modelExerciseAction, {});
  return (
    <form action={action} className="stack">
      <p>{prompt}</p>
      <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <input type="hidden" name="modelId" value={modelId} />
      <label>Your working<textarea name="response" defaultValue={initial} /></label>
      {state.ok ? <p className="notice">{state.ok}</p> : null}
      <button className="btn-primary" disabled={pending} type="submit">Save exercise</button>
    </form>
  );
}
