"use client";

import { useActionState } from "react";
import { conclusionAction } from "@/app/actions";
import type { ActionState } from "@/lib/action-state";

export function ConclusionForm({ contrastId, initial }: { contrastId: string; initial: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(conclusionAction, {});
  return (
    <form action={action} className="stack">
      <input type="hidden" name="contrastId" value={contrastId} />
      <label>Your conclusion<textarea name="conclusion" defaultValue={initial} /></label>
      {state.ok ? <p className="notice">{state.ok}</p> : null}
      <button className="btn-primary" disabled={pending} type="submit">Save conclusion</button>
    </form>
  );
}
