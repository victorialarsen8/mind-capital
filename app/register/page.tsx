import Link from "next/link";
import { LegalFooter } from "@/components/legal-footer";
import { Crest } from "@/components/shell";
import { RegisterForm } from "@/components/auth-forms";

export default function RegisterPage() {
  return (
    <main className="gate">
      <Crest size={42} />
      <p className="gate-name">Mind Capital</p>
      <p className="gate-line">Think deeper. Lead better. See differently.</p>
      <hr className="rule" />
      <h1>Membership</h1>
      <p className="small muted">The clock starts at 08:00 in Dubai. You may change both.</p>
      <RegisterForm />
      <p className="small muted"><Link href="/login">Already a member</Link></p>
      <LegalFooter />
    </main>
  );
}
