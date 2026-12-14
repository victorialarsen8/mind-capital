import Link from "next/link";
import { LegalFooter } from "@/components/legal-footer";
import { Crest } from "@/components/shell";
import { LoginForm } from "@/components/auth-forms";

export default function LoginPage() {
  return (
    <main className="gate">
      <Crest size={42} />
      <p className="gate-name">Mind Capital</p>
      <p className="gate-line">Think deeper. Lead better. See differently.</p>
      <hr className="rule" />
      <h1>Enter</h1>
      <LoginForm />
      <p className="small muted">A private library. One thought a day. <Link href="/register">Request membership</Link></p>
      <LegalFooter />
    </main>
  );
}
