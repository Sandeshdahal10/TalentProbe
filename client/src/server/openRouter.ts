import { getEnv } from "./env";

interface ChatMessage {
  role: "system" | "user";
  content: string;
}

interface ChatCompletion {
  choices?: { message?: { content?: string } }[];
}

/** Sends chat messages to OpenRouter and returns the reply text. */
export async function askAi(messages: ChatMessage[]): Promise<string> {
  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getEnv("OPENROUTER_API_KEY")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ model: "openai/gpt-4o-mini", messages }),
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new Error(`${response.status} ${await response.text()}`);
    }
    const data = (await response.json()) as ChatCompletion;
    const content = data.choices?.[0]?.message?.content;
    if (!content?.trim()) throw new Error("AI returned empty response.");
    return content;
  } catch (error) {
    console.error("OpenRouter Error:", error);
    throw new Error("OpenRouter API Error");
  }
}

/** Parses a JSON reply, with or without a ```json fence around it. */
export function parseAiJson<T>(reply: string): Partial<T> {
  return JSON.parse(reply.replace(/```(?:json)?/g, "").trim()) as Partial<T>;
}
