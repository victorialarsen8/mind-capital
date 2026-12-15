"use client";

import { useActionState } from "react";
import { changePasswordAction, deleteAccountAction, logoutAction, updateProfileAction } from "@/app/actions";
import type { ActionState } from "@/lib/action-state";
import type { Profile } from "@/lib/profile";
import { PreferenceFields } from "@/components/preference-fields";

export function ProfileForms({
  name,
  email,
  timezone,
  deliveryTime,
  profile,
  thinkers,
  notices,
  pushConfigured = false,
}: {
  name: string;
  email: string;
  timezone: string;
  deliveryTime: string;
  profile: Profile;
  thinkers: { slug: string; name: string }[];
  notices: string[];
  pushConfigured?: boolean;
}) {
  const [prefs, savePrefs, pending] = useActionState<ActionState, FormData>(updateProfileAction, {});
  const [password, savePassword, passwordPending] = useActionState<ActionState, FormData>(changePasswordAction, {});
  const [deletion, saveDelete, deletePending] = useActionState<ActionState, FormData>(deleteAccountAction, {});
  return (
    <div className="stack">
      {notices.map((notice) => <p key={notice} className="notice">{notice}</p>)}
      <form action={savePrefs} className="stack">
        <label>Name<input name="name" type="text" defaultValue={name} /></label>
        {prefs.error ? <p className="notice" role="alert">{prefs.error}</p> : null}
        {prefs.ok ? <p className="notice">{prefs.ok}</p> : null}
        <PreferenceFields profile={profile} timezone={timezone} deliveryTime={deliveryTime} thinkers={thinkers} pushConfigured={pushConfigured} />
        <button className="btn-primary" disabled={pending} type="submit">Save preferences</button>
      </form>
      <form action={savePassword} className="panel stack">
        <p className="kicker">Password</p>
        {password.error ? <p className="notice" role="alert">{password.error}</p> : null}
        {password.ok ? <p className="notice">{password.ok}</p> : null}
        <label>Current password<input name="current" type="password" autoComplete="current-password" /></label>
        <label>New password<input name="next" type="password" autoComplete="new-password" minLength={10} /></label>
        <button className="btn" disabled={passwordPending} type="submit">Update password</button>
      </form>
      <div className="panel stack">
        <p className="kicker">Your data</p>
        <p className="small">Export downloads every note, preference, and bookmark on this account. The password is not included.</p>
        <a className="btn" href="/api/account/export">Export all data</a>
        <form action={logoutAction}><button className="btn" type="submit">Sign out</button></form>
      </div>
      <form action={saveDelete} className="panel stack">
        <p className="kicker">Delete account</p>
        <p className="small">This permanently deletes the account, journal, voice notes, and saved work. Type {email} to confirm.</p>
        {deletion.error ? <p className="notice" role="alert">{deletion.error}</p> : null}
        <label>Confirm email<input name="confirm" type="email" /></label>
        <button className="btn" disabled={deletePending} type="submit">Delete account and data</button>
      </form>
    </div>
  );
}
