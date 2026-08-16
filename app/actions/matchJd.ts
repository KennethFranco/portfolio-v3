"use server";

import { buildJdSystemPrompt, getModel, withRetry } from "@/lib/ai";

export interface MatchJdOutput {
  success: boolean;
  reply?: string;
  error?: string;
}

export async function matchJdAction(jdText: string): Promise<MatchJdOutput> {
  const text = jdText?.trim();
  if (!text) {
    return { success: false, error: "Job description is empty." };
  }

  const model = getModel(buildJdSystemPrompt());
  if (!model) {
    return { success: false, error: "Assistant temporarily unavailable." };
  }

  try {
    const result = await withRetry(() => model.generateContent(text));
    const reply = result.response.text();
    return { success: true, reply };
  } catch {
    return { success: false, error: "Assistant temporarily unavailable." };
  }
}
