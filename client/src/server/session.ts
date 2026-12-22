import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { getEnv } from "./env";
import { HttpError } from "./http";

const COOKIE_NAME = "token";
const cookieOptions = {
  httpOnly: true,
  // Pages and API share one address, so the cookie never needs to go cross-site.
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

const getSecret = () => new TextEncoder().encode(getEnv("JWT_SECRET"));

export async function createSession(userId: string): Promise<void> {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
  (await cookies()).set(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).set(COOKIE_NAME, "", { ...cookieOptions, maxAge: 0 });
}

/** Returns the logged-in user's id, or throws the error response to send. */
export async function requireUserId(): Promise<string> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) throw new HttpError(400, "User does not have token");
  const secret = getSecret();
  try {
    const { payload } = await jwtVerify<{ userId?: unknown }>(token, secret, {
      algorithms: ["HS256"],
    });
    if (typeof payload.userId === "string") return payload.userId;
  } catch {
    // Expired or tampered: same answer as a token without a user.
  }
  throw new HttpError(401, "Invalid token");
}
