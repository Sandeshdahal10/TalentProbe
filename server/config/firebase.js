/**
 * Firebase token verification
 * Checks that a Firebase ID token was signed by Google for this project.
 */
import { createRemoteJWKSet, jwtVerify } from "jose";

// Must match projectId in client/src/utils/firebase.js. Not a secret.
const FIREBASE_PROJECT_ID = "ai-interview-5d51f";

const googleKeys = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

export const verifyFirebaseToken = async (idToken) => {
  const { payload } = await jwtVerify(idToken, googleKeys, {
    algorithms: ["RS256"],
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
    audience: FIREBASE_PROJECT_ID,
    requiredClaims: ["sub", "exp"],
  });
  return payload;
};

// True when the token itself is bad, false for problems such as Google being unreachable.
export const isInvalidTokenError = (error) =>
  /^ERR_(JWT|JWS|JOSE|JWKS_NO_MATCHING_KEY)/.test(error.code || "");
