export type JumpSection = "about" | "experience" | "contact" | "projects" | null;

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  tag?: "from resume" | "general" | null;
  jumpSection?: JumpSection;
  seen?: boolean;
  timestamp: number;
}
