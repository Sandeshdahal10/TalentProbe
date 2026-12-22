import mongoose from "mongoose";
import Interview, { type IQuestion } from "./models/interview";

/** Finds an interview only if it belongs to this user. */
export async function findOwnInterview(interviewId: unknown, userId: string) {
  if (typeof interviewId !== "string" || !mongoose.isValidObjectId(interviewId))
    return null;
  return Interview.findOne({ _id: interviewId, userId });
}

type ScoreKey = "score" | "confidence" | "communication" | "correctness";

export function averageOf(questions: IQuestion[], key: ScoreKey): number {
  if (!questions.length) return 0;
  return questions.reduce((sum, q) => sum + (q[key] || 0), 0) / questions.length;
}

export const toOneDecimal = (value: number) => Number(value.toFixed(1));
