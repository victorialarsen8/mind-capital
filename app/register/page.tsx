import { RegisterForm } from "@/components/auth-forms";

export default function RegisterPage() {
  return (
    <main className="auth-screen">
      <section className="auth-quote">
        <div>
          <p className="kicker" style={{ color: "#d7c09a" }}>Mind Capital</p>
          <p>Not a quote machine. A place to be argued with.</p>
        </div>
        <p className="small" style={{ color: "#eadfce" }}>Dubai is the default clock: 08:00, Asia/Dubai. You can change both.</p>
      </section>
      <section className="auth-panel">
        <p className="kicker">Create an account</p>
        <h1 className="serif" style={{ fontSize: "2.6rem", margin: "0 0 1rem" }}>Begin</h1>
        <RegisterForm />
      </section>
    </main>
  );
}
