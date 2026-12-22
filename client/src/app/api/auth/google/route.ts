import { NextResponse } from "next/server";
import { connectDb } from "@/server/db";
import { isInvalidTokenError, verifyFirebaseToken } from "@/server/firebase";
import { errorResponse, HttpError, readJson } from "@/server/http";
import User from "@/server/models/user";
import { createSession } from "@/server/session";

/** Logs in with a Firebase ID token, creating the user on first login. */
export async function POST(request: Request) {
  try {
    const { idToken } = await readJson(request);
    if (!idToken) throw new HttpError(400, "Google ID token is required");
    if (typeof idToken !== "string") {
      throw new HttpError(401, "Invalid Google ID token");
    }
    const { name, email, email_verified } = await verifyFirebaseToken(idToken);
    if (!email || !email_verified) {
      throw new HttpError(401, "Google email is not verified");
    }

    await connectDb();
    const user =
      (await User.findOne({ email })) ??
      (await User.create({ name: name || email.split("@")[0], email }));
    await createSession(user._id.toString());
    return NextResponse.json(user);
  } catch (error) {
    if (isInvalidTokenError(error)) {
      return errorResponse(new HttpError(401, "Invalid Google ID token"));
    }
    return errorResponse(error, "Error in google auth");
  }
}
