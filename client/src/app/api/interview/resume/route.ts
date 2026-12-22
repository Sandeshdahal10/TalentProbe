import { NextResponse } from "next/server";
import { getDocumentProxy } from "unpdf";
import { errorResponse, HttpError } from "@/server/http";
import { askAi, parseAiJson } from "@/server/openRouter";
import { requireUserId } from "@/server/session";

export const maxDuration = 60;

// Vercel rejects request bodies over 4.5 MB before they reach this code.
const MAX_RESUME_BYTES = 4 * 1024 * 1024;

interface ResumeDetails {
  role: string;
  experience: string;
  projects: string[];
  skills: string[];
}

async function readPdfText(file: File): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
  let text = "";
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    text +=
      content.items.map((item) => ("str" in item ? item.str : "")).join(" ") +
      "\n";
  }
  return text.replace(/\s+/g, " ").trim();
}

/** Extracts role, experience, projects and skills from an uploaded PDF. */
export async function POST(request: Request) {
  try {
    await requireUserId();
    const form = await request.formData().catch(() => null);
    const file = form?.get("resume");
    if (!(file instanceof File)) {
      throw new HttpError(400, "Resume file is required.");
    }
    if (file.size > MAX_RESUME_BYTES) {
      throw new HttpError(413, "Resume must be smaller than 4 MB.");
    }

    const resumeText = await readPdfText(file);
    const reply = await askAi([
      {
        role: "system",
        content: `Extract structured data from resume.
                Return strictly JSON:

            {
            "role":"string",
            "experience":"string",
            "projects":["project1","project2"],
            "skills":["skill1","skill2"]    
            }
                `,
      },
      { role: "user", content: resumeText },
    ]);
    const { role, experience, projects, skills } =
      parseAiJson<ResumeDetails>(reply);
    return NextResponse.json({ role, experience, projects, skills, resumeText });
  } catch (error) {
    return errorResponse(error);
  }
}
