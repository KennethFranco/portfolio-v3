import { matchJdAction } from "@/app/actions/matchJd";

describe("matchJdAction Server Action", () => {
  it("returns error result when job description text is blank", async () => {
    const res = await matchJdAction("");
    expect(res.success).toBe(false);
  });

  it("returns error result when job description text is only whitespace", async () => {
    const res = await matchJdAction("   \n  ");
    expect(res.success).toBe(false);
  });

  it("returns a graceful error when no API key is configured", async () => {
    const original = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const res = await matchJdAction("We need a React engineer.");
    expect(res.success).toBe(false);
    expect(res.error).toBe("Assistant temporarily unavailable.");
    if (original) process.env.GEMINI_API_KEY = original;
  });
});
