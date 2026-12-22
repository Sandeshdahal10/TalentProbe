import { NextResponse } from "next/server";
import { connectDb } from "@/server/db";
import { errorResponse, HttpError, readJson } from "@/server/http";
import {
  averageOf,
  findOwnInterview,
  toOneDecimal,
} from "@/server/interviews";
import { requireUserId } from "@/server/session";

/** Marks the interview as completed and returns the report. */
export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const { interviewId } = await readJson(request);
    await connectDb();
    const interview = await findOwnInterview(interviewId, userId);
    if (!interview) throw new HttpError(400, "Failed to find interview.");

    const { questions } = interview;
    interview.finalScore = averageOf(questions, "score");
    interview.status = "Completed";
    await interview.save();

    return NextResponse.json({
      finalScore: toOneDecimal(interview.finalScore),
      confidence: toOneDecimal(averageOf(questions, "confidence")),
      communication: toOneDecimal(averageOf(questions, "communication")),
      correctness: toOneDecimal(averageOf(questions, "correctness")),
      questionWiseScore: questions.map((q) => ({
        question: q.question,
        score: q.score || 0,
        feedback: q.feedback || "",
        confidence: q.confidence || 0,
        communication: q.communication || 0,
        correctness: q.correctness || 0,
      })),
    });
  } catch (error) {
    return errorResponse(error, "Failed to finish interview");
  }
}
