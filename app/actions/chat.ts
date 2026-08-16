"use server";

import { buildChatSystemPrompt, detectTopic, getModel, withRetry } from "@/lib/ai";
import type { JumpSection } from "@/types/ai";

export interface ChatActionInput {
  messages: Array<{ role: "user" | "assistant"; content: string }>;
}

export interface ChatActionOutput {
  success: boolean;
  reply?: string;
  tag?: "from resume" | "general";
  jumpSection?: JumpSection;
  error?: string;
}

export async function chatAction(input: ChatActionInput): Promise<ChatActionOutput> {
  const messages = input?.messages ?? [];
  const last = messages[messages.length - 1];
  if (!messages.length || !last?.content?.trim()) {
    return { success: false, error: "Message is empty." };
  }

  const model = getModel(buildChatSystemPrompt());
  if (!model) {
    return { success: false, error: "Assistant temporarily unavailable." };
  }

  try {
    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    // Gemini requires chat history to start with a user turn — drop any
    // leading assistant turns (e.g. the static greeting bubble).
    while (history.length && history[0].role === "model") history.shift();

    const chat = model.startChat({ history });
    const result = await withRetry(() => chat.sendMessage(last.content));
    const reply = result.response.text();
    const { tag, section } = detectTopic(last.content);
    return { success: true, reply, tag, jumpSection: section };
  } catch {
    return { success: false, error: "Assistant temporarily unavailable." };
  }
}
