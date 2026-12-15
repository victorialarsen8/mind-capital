import { hasAvatar } from "./avatar";
import { hasBackground } from "./background";
import { greeting, memberNumber, memberSince } from "./membership";
import type { UserRecord } from "./store";

export async function publicUser(user: UserRecord) {
  return {
    hasPhoto: await hasAvatar(user.id),
    hasBackground: await hasBackground(user.id),
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    timezone: user.timezone,
    deliveryTime: user.deliveryTime,
    onboardingComplete: user.onboardingComplete,
    profile: user.profile,
    theme: user.theme,
    createdAt: user.createdAt,
    greeting: greeting(user.name, user.timezone),
    memberNumber: memberNumber(user.id),
    memberSince: memberSince(user.createdAt, user.timezone),
  };
}
