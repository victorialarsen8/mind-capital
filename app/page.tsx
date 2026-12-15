import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { FlipCard } from "@/components/flip-card";
import { LegalFooter } from "@/components/legal-footer";
import { InstallHint } from "@/components/install-hint";
import { Crest, Lockup } from "@/components/shell";
import { integrationStatus } from "@/lib/config";
import { getCurrentUser } from "@/lib/session";
import { listThoughts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user && !user.onboardingComplete) redirect("/onboarding");
  if (user) redirect("/today");
  const url = integrationStatus().appUrl || "https://mind-capital-seven.vercel.app";
  const qr = await QRCode.toString(url, { type: "svg", margin: 0, color: { dark: "#3e1520", light: "#00000000" } });
  let quote = "Learning without thought is labour lost; thought without learning is perilous.";
  let attribution = "Confucius";
  let perspective = "Study without judgment cannot decide. Judgment without study cannot tell a fashion from a finding.";
  let question = "This month, which have you been doing without the other: gathering, or thinking?";
  try {
    const thoughts = await listThoughts();
    const sample = thoughts
      .filter((thought) => thought.text.length < 120 && (thought.attribution || "").length < 28)
      .sort((a, b) => a.text.length - b.text.length)[0] || thoughts[0];
    if (sample) {
      quote = sample.text;
      attribution = sample.attribution || "Mind Capital";
      perspective = sample.perspective;
      question = sample.question;
    }
  } catch {
    /* a quiet sample is enough if the shelves are still closed */
  }
  return (
    <div className="landing-shell">
      <header className="mast">
        <Link href="/" className="mast-brand" aria-label="Mind Capital"><Lockup width={210} /></Link>
        <nav className="mast-nav landing-nav" aria-label="Enter">
          <Link href="/login">Sign in</Link>
          <Link href="/register">Membership</Link>
        </nav>
      </header>
      <main className="landing">
        <div>
          <p className="gate-line">Think deeper. Lead better. See differently.</p>
          <h1>One thought, each morning.</h1>
          <p className="landing-offer">A sourced idea, a question, a library, and a journal that stays yours.</p>
          <p className="landing-enter">
            <Link className="text-link" href="/login">Sign in</Link>
            <Link className="text-link" href="/register">Create a membership</Link>
          </p>
          <div className="phone-invite">
            <div className="qr" dangerouslySetInnerHTML={{ __html: qr }} />
            <p>On your phone</p>
          </div>
        </div>
        <FlipCard
          className="invite ornament-gold-rule"
          label="A sample thought"
          front={
            <>
              <header className="card-top"><Crest size={26} /><span>A sample</span></header>
              <h2 className="pull">{quote}</h2>
              <span className="invite-mark" aria-hidden />
              <p className="author-caps">{attribution}</p>
            </>
          }
          back={
            <>
              <p className="question-label">Perspective</p>
              <p className="perspective">{perspective}</p>
              <p className="question-label">Question of the day</p>
              <p className="question">{question}</p>
            </>
          }
        />
      </main>
      <LegalFooter />
      <InstallHint />
    </div>
  );
}
