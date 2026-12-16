import { notFound, redirect } from "next/navigation";
import { adminAccess } from "./admin";
import { getCurrentUser } from "./session";

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.onboardingComplete) redirect("/onboarding");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (adminAccess(user.role) === "missing") notFound();
  return user;
}
