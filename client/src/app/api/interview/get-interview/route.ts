import { NextResponse } from "next/server";
import { connectDb } from "@/server/db";
import { errorResponse } from "@/server/http";
import Interview from "@/server/models/interview";
import { requireUserId } from "@/server/session";

/** Lists the user's interviews, newest first. */
export async function GET() {
  try {
    const userId = await requireUserId();
    await connectDb();
    const interviews = await Interview.find({ userId })
      .sort({ createdAt: -1 })
      .select("role experience mode finalScore status createdAt");
    return NextResponse.json(interviews);
  } catch (error) {
    return errorResponse(error, "Failed to get interviews");
  }
}
