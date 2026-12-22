import mongoose, { type Model, type Types } from "mongoose";

export const INTERVIEW_MODES = ["HR", "Technical"] as const;
export type InterviewMode = (typeof INTERVIEW_MODES)[number];

export interface IQuestion {
  question: string;
  difficulty: string;
  timeLimit: number;
  answer?: string;
  feedback?: string;
  score: number;
  confidence: number;
  communication: number;
  correctness: number;
}

export interface IInterview {
  userId: Types.ObjectId;
  role: string;
  experience: string;
  mode: InterviewMode;
  resumeText?: string;
  questions: IQuestion[];
  finalScore: number;
  status: "Incompleted" | "Completed";
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new mongoose.Schema<IQuestion>({
  question: String,
  difficulty: String,
  timeLimit: Number,
  answer: String,
  feedback: String,
  score: { type: Number, default: 0 },
  confidence: { type: Number, default: 0 },
  communication: { type: Number, default: 0 },
  correctness: { type: Number, default: 0 },
});

const interviewSchema = new mongoose.Schema<IInterview>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: { type: String, required: true },
    experience: { type: String, required: true },
    mode: { type: String, enum: INTERVIEW_MODES, required: true },
    resumeText: String,
    questions: [questionSchema],
    finalScore: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Incompleted", "Completed"],
      default: "Incompleted",
    },
  },
  { timestamps: true },
);

const Interview =
  (mongoose.models.Interview as Model<IInterview> | undefined) ??
  mongoose.model<IInterview>("Interview", interviewSchema);

export default Interview;
