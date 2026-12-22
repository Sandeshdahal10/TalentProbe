type ServerEnv = "MONGODB_URL" | "JWT_SECRET" | "OPENROUTER_API_KEY";

/** Reads a required server-only variable. Never prefix these with NEXT_PUBLIC_. */
export function getEnv(name: ServerEnv): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}
