import { createRemoteJWKSet, errors, jwtVerify } from "jose";

// Must match projectId in src/utils/firebase.js. Not a secret.
const FIREBASE_PROJECT_ID = "ai-interview-5d51f";

const googleKeys = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

interface FirebaseClaims {
  name?: string;
  email?: string;
  email_verified?: boolean;
}

/** Checks that an ID token was signed by Google for this Firebase project. */
export async function verifyFirebaseToken(idToken: string) {
  const { payload } = await jwtVerify<FirebaseClaims>(idToken, googleKeys, {
    algorithms: ["RS256"],
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
    audience: FIREBASE_PROJECT_ID,
    requiredClaims: ["sub", "exp"],
  });
  return payload;
}

/** True when the token itself is bad, false when e.g. Google is unreachable. */
export function isInvalidTokenError(error: unknown): boolean {
  return (
    error instanceof errors.JOSEError &&
    /^ERR_(JWT|JWS|JOSE|JWKS_NO_MATCHING_KEY)/.test(error.code) &&
    error.code !== errors.JOSEError.code
  );
}
