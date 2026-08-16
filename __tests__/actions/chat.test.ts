import { chatAction } from "@/app/actions/chat";

describe("chatAction Server Action", () => {
  it("returns error result when user query messages are empty", async () => {
    const res = await chatAction({ messages: [] });
    expect(res.success).toBe(false);
  });

  it("returns error result when the last message has no content", async () => {
    const res = await chatAction({ messages: [{ role: "user", content: "   " }] });
    expect(res.success).toBe(false);
  });

  it("returns a graceful error when no API key is configured", async () => {
    const original = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const res = await chatAction({ messages: [{ role: "user", content: "What does Kenneth do?" }] });
    expect(res.success).toBe(false);
    expect(res.error).toBe("Assistant temporarily unavailable.");
    if (original) process.env.GEMINI_API_KEY = original;
  });
});
