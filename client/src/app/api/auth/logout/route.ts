import { NextResponse } from "next/server";
import { errorResponse } from "@/server/http";
import { clearSession } from "@/server/session";

export async function GET() {
  try {
    await clearSession();
    return NextResponse.json({ message: "Logged out successfully" });
  } catch (error) {
    return errorResponse(error, "Error in logging out");
  }
}
