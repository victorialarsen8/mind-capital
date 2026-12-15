import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding-form";
import { integrationStatus } from "@/lib/config";
import { boot } from "@/lib/boot";
import { getCurrentUser } from "@/lib/session";
import { listThinkers } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  await boot();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.onboardingComplete) redirect("/today");
  const thinkers = (await listThinkers()).map((thinker) => ({ slug: thinker.slug, name: thinker.name }));
  return (
    <main className="page" style={{ paddingTop: "3rem" }}>
      <p className="kicker">Welcome, {user.name}</p>
      <h1 className="serif" style={{ fontSize: "3rem", marginTop: 0 }}>How should the desk be set?</h1>
      <OnboardingForm thinkers={thinkers} pushConfigured={integrationStatus().push} />
    </main>
  );
}
