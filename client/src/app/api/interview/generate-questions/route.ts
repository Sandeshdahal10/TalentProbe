import { NextResponse } from "next/server";
import { connectDb } from "@/server/db";
import {
  asText,
  asTextList,
  errorResponse,
  HttpError,
  readJson,
} from "@/server/http";
import Interview, {
  INTERVIEW_MODES,
  type InterviewMode,
} from "@/server/models/interview";
import User from "@/server/models/user";
import { askAi } from "@/server/openRouter";
import { requireUserId } from "@/server/session";

export const maxDuration = 60;

const INTERVIEW_COST = 50;

// One entry per question, in order.
const QUESTION_PLAN = [
  { difficulty: "easy", timeLimit: 60 },
  { difficulty: "easy", timeLimit: 60 },
  { difficulty: "medium", timeLimit: 90 },
  { difficulty: "medium", timeLimit: 90 },
  { difficulty: "hard", timeLimit: 120 },
];

const SYSTEM_PROMPT = `
You are a real human interviewer conducting a professional interview.

Speak in simple, natural English as if you are directly talking to the candidate.

Generate exactly 5 interview questions.

Strict Rules:
- Each question must contain between 15 and 25 words.
- Each question must be a single complete sentence.
- Do NOT number them.
- Do NOT add explanations.
- Do NOT add extra text before or after.
- One question per line only.
- Keep language simple and conversational.
- Questions must feel practical and realistic.

Difficulty progression:
Question 1 → easy  
Question 2 → easy  
Question 3 → medium  
Question 4 → medium  
Question 5 → hard  

Make questions based on the candidate’s role, experience,interviewMode, projects, skills, and resume details.
`;

const isMode = (mode: string): mode is InterviewMode =>
  (INTERVIEW_MODES as readonly string[]).includes(mode);

/** Generates the questions, charges credits and creates the interview. */
export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const body = await readJson(request);
    const role = asText(body.role);
    const experience = asText(body.experience);
    const mode = asText(body.mode);
    if (!role || !experience || !mode) {
      throw new HttpError(400, "Role, experience and mode are required");
    }
    if (!isMode(mode)) {
      throw new HttpError(400, "Mode must be HR or Technical");
    }

    await connectDb();
    const user = await User.findById(userId);
    if (!user) throw new HttpError(404, "User not found");
    if (user.credits < INTERVIEW_COST) {
      throw new HttpError(
        400,
        "Not enough credits.Minimum 50 credits required to start interview",
      );
    }

    const resumeText = asText(body.resumeText) || "None";
    const reply = await askAi([
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `
     Role: ${role}
     Experience: ${experience}
     InterviewMode: ${mode}
     Projects: ${asTextList(body.projects).join(", ") || "None"}
     Skills: ${asTextList(body.skills).join(", ") || "None"}
     Resume: ${resumeText}
     `,
      },
    ]);
    const lines = reply
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const questions = QUESTION_PLAN.flatMap((plan, index) => {
      const question = lines[index];
      return question ? [{ question, ...plan }] : [];
    });

    user.credits -= INTERVIEW_COST;
    await user.save();

    const interview = await Interview.create({
      userId: user._id,
      role,
      experience,
      mode,
      resumeText,
      questions,
    });
    return NextResponse.json({
      interviewId: interview._id,
      creditsLeft: user.credits,
      userName: user.name,
      questions: interview.questions,
    });
  } catch (error) {
    return errorResponse(error, "Failed to start interview");
  }
}
