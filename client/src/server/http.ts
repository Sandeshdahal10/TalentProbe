import { NextResponse } from "next/server";

/** An error whose message and status are sent to the client as they are. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Every API error has the shape { message }. */
export function errorResponse(error: unknown, prefix?: string) {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { message: error.message },
      { status: error.status },
    );
  }
  console.error(prefix ?? "API error", error);
  const message = error instanceof Error ? error.message : String(error);
  return NextResponse.json(
    { message: prefix ? `${prefix}: ${message}` : message },
    { status: 500 },
  );
}

/** Reads a JSON object body. Fields are unknown until the route checks them. */
export async function readJson(
  request: Request,
): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "Request body must be valid JSON");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }
  return body as Record<string, unknown>;
}

export const asText = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

export const asTextList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
