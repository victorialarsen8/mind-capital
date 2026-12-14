"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction } from "@/app/actions";
import type { ActionState } from "@/lib/action-state";

function ErrorNote({ error }: { error?: string }) {
  if (!error) return null;
  return <p className="notice" role="alert">{error}</p>;
}

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(loginAction, {});
  return (
    <form action={action} className="stack">
      <ErrorNote error={state.error} />
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="btn-primary" type="submit" disabled={pending}>{pending ? "Signing in…" : "Enter"}</button>
      <p className="small muted">No account yet? <Link href="/register">Create one</Link>.</p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(registerAction, {});
  return (
    <form action={action} className="stack">
      <ErrorNote error={state.error} />
      <label>Name<input name="name" type="text" autoComplete="name" required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
      <p className="small muted">At least 10 characters. Your journal is private to this account.</p>
      <button className="btn-primary" type="submit" disabled={pending}>{pending ? "Creating…" : "Create account"}</button>
      <p className="small muted">Already registered? <Link href="/login">Sign in</Link>.</p>
    </form>
  );
}
