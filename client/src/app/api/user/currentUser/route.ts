import { NextResponse } from "next/server";
import { connectDb } from "@/server/db";
import { errorResponse, HttpError } from "@/server/http";
import User from "@/server/models/user";
import { requireUserId } from "@/server/session";

export async function GET() {
  try {
    const userId = await requireUserId();
    await connectDb();
    const user = await User.findById(userId);
    if (!user) throw new HttpError(404, "User not found");
    return NextResponse.json(user);
  } catch (error) {
    return errorResponse(error, "Error in getCurrentUser controller");
  }
}
