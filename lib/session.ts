import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { deleteSession, findUserBySession, insertSession } from "./store";

export const SESSION_COOKIE = "dp_session";

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function openSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
  await insertSession(userId, hashToken(token), expires.toISOString());
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function closeSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await deleteSession(hashToken(token));
  jar.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async () => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const user = await findUserBySession(hashToken(token));
  if (!user) {
    jar.delete(SESSION_COOKIE);
    return null;
  }
  return user;
});
