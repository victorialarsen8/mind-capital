import Link from "next/link";
import { LegalFooter } from "@/components/legal-footer";
import { Lockup } from "@/components/shell";
import { LoginForm } from "@/components/auth-forms";

export default function LoginPage() {
  return (
    <main className="gate">
      <Lockup width={240} />
      <p className="gate-line">Think deeper. Lead better. See differently.</p>
      <hr className="rule" />
      <h1>Enter</h1>
      <LoginForm />
      <p className="small muted">A private library. One thought a day. <Link href="/register">Request membership</Link></p>
      <LegalFooter />
    </main>
  );
}
