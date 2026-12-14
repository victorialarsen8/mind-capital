import { greeting, memberNumber, memberSince } from "./membership";
import type { UserRecord } from "./store";

export function publicUser(user: UserRecord) {
  return {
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
