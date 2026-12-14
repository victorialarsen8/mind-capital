import { Redirect } from "expo-router";
import { useSession } from "../src/session";

export default function Index() {
  const { ready, user } = useSession();
  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;
  if (!user.onboardingComplete) return <Redirect href="/onboarding" />;
  return <Redirect href="/today" />;
}
