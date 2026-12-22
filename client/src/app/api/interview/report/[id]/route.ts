import { NextResponse } from "next/server";
import { connectDb } from "@/server/db";
import { errorResponse, HttpError } from "@/server/http";
import {
  averageOf,
  findOwnInterview,
  toOneDecimal,
} from "@/server/interviews";
import { requireUserId } from "@/server/session";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await requireUserId();
    const { id } = await params;
    await connectDb();
    const interview = await findOwnInterview(id, userId);
    if (!interview) throw new HttpError(404, "Interview not found");

    const { questions } = interview;
    return NextResponse.json({
      finalScore: interview.finalScore,
      confidence: toOneDecimal(averageOf(questions, "confidence")),
      communication: toOneDecimal(averageOf(questions, "communication")),
      correctness: toOneDecimal(averageOf(questions, "correctness")),
      questionWiseScore: questions,
    });
  } catch (error) {
    return errorResponse(error, "Failed to get interview report");
  }
}
