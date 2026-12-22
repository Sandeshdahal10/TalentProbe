import { NextResponse } from "next/server";
import { connectDb } from "@/server/db";
import { errorResponse, HttpError, readJson } from "@/server/http";
import { findOwnInterview } from "@/server/interviews";
import { askAi, parseAiJson } from "@/server/openRouter";
import { requireUserId } from "@/server/session";

export const maxDuration = 60;

interface Evaluation {
  confidence: number;
  communication: number;
  correctness: number;
  finalScore: number;
  feedback: string;
}

const SYSTEM_PROMPT = `
You are a professional human interviewer evaluating a candidate's answer in a real interview.

Evaluate naturally and fairly, like a real person would.

Score the answer in these areas (0 to 10):

1. Confidence – Does the answer sound clear, confident, and well-presented?
2. Communication – Is the language simple, clear, and easy to understand?
3. Correctness – Is the answer accurate, relevant, and complete?

Rules:
- Be realistic and unbiased.
- Do not give random high scores.
- If the answer is weak, score low.
- If the answer is strong and detailed, score high.
- Consider clarity, structure, and relevance.

Calculate:
finalScore = average of confidence, communication, and correctness (rounded to nearest whole number).

Feedback Rules:
- Write natural human feedback.
- 10 to 15 words only.
- Sound like real interview feedback.
- Can suggest improvement if needed.
- Do NOT repeat the question.
- Do NOT explain scoring.
- Keep tone professional and honest.

Return ONLY valid JSON in this format:

{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short human feedback"
}
`;

/** Scores one answer and saves the result on the interview. */
export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const { interviewId, questionIndex, answer, timeTaken } =
      await readJson(request);

    await connectDb();
    const interview = await findOwnInterview(interviewId, userId);
    const question =
      typeof questionIndex === "number"
        ? interview?.questions[questionIndex]
        : undefined;
    if (!interview || !question) {
      throw new HttpError(404, "Interview question not found");
    }

    if (typeof answer !== "string" || !answer) {
      question.score = 0;
      question.feedback = "You did not submit an answer.";
      question.answer = "";
    } else if (typeof timeTaken === "number" && timeTaken > question.timeLimit) {
      question.score = 0;
      question.feedback = "Your answer exceeded the time limit of seconds.";
      question.answer = answer;
    } else {
      const reply = await askAi([
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `
Question: ${question.question}
Answer: ${answer}
`,
        },
      ]);
      const result = parseAiJson<Evaluation>(reply);
      question.answer = answer;
      question.confidence = result.confidence ?? 0;
      question.communication = result.communication ?? 0;
      question.correctness = result.correctness ?? 0;
      question.score = result.finalScore ?? 0;
      question.feedback = result.feedback;
    }

    await interview.save();
    return NextResponse.json({ feedback: question.feedback });
  } catch (error) {
    return errorResponse(error, "failed to submit answer");
  }
}
