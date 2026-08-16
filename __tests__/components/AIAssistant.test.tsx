import { render, screen, fireEvent } from "@testing-library/react";
import { AIAssistant } from "@/components/ai/AIAssistant";

describe("AI Assistant View", () => {
  beforeEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  it("switches between Ask a Question and Match Job Description tabs", () => {
    render(<AIAssistant onJumpToSection={jest.fn()} />);
    fireEvent.click(screen.getByText(/Match a job description/i));
    expect(screen.getByPlaceholderText(/Paste a job description/i)).toBeInTheDocument();
  });

  it("shows the greeting message and suggested prompt chips on load", () => {
    render(<AIAssistant onJumpToSection={jest.fn()} />);
    expect(screen.getByText(/ask me about experience, skills, or projects/i)).toBeInTheDocument();
    expect(screen.getByText("What are his skills?")).toBeInTheDocument();
  });

  it("sends a suggested chip and shows the assistant's (fallback) reply", async () => {
    render(<AIAssistant onJumpToSection={jest.fn()} />);
    fireEvent.click(screen.getByText("What does Kenneth do?"));
    expect(await screen.findByText("Assistant temporarily unavailable.")).toBeInTheDocument();
  });
});
