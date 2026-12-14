import Link from "next/link";
import { LoginForm } from "@/components/auth-forms";

export default function LoginPage() {
  return (
    <main className="auth-screen">
      <section className="auth-quote">
        <div>
          <p className="kicker" style={{ color: "#d7c09a" }}>Mind Capital</p>
          <p>Think deeper. Lead better. See differently.</p>
        </div>
        <p className="small" style={{ color: "#eadfce", maxWidth: "36rem" }}>
          A private intellectual studio. One thought a day, examined rather than admired. Journal entries stay on your account.
        </p>
      </section>
      <section className="auth-panel">
        <p className="kicker">Sign in</p>
        <h1 className="serif" style={{ fontSize: "2.6rem", margin: "0 0 1rem" }}>Return to the desk</h1>
        <LoginForm />
        <p className="small muted" style={{ marginTop: "2rem" }}><Link href="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
