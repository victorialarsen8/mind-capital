"use client";

import { useActionState } from "react";
import { onboardingAction } from "@/app/actions";
import type { ActionState } from "@/lib/action-state";
import { defaultProfile } from "@/lib/profile";
import { PreferenceFields } from "@/components/preference-fields";

export function OnboardingForm({ thinkers, pushConfigured = false }: { thinkers: { slug: string; name: string }[]; pushConfigured?: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(onboardingAction, {});
  return (
    <form action={action} className="stack">
      <p className="muted">Each morning the circle reads one thought. Interests arrange the library. Delivery is 08:00 in Asia/Dubai.</p>
      {state.error ? <p className="notice" role="alert">{state.error}</p> : null}
      <PreferenceFields profile={defaultProfile()} timezone="Asia/Dubai" deliveryTime="08:00" thinkers={thinkers} pushConfigured={pushConfigured} />
      <button className="btn-primary" disabled={pending} type="submit">{pending ? "Saving…" : "Enter the studio"}</button>
    </form>
  );
}
