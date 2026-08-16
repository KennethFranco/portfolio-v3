"use client";

import { useEffect, useRef, useState } from "react";
import { chatAction } from "@/app/actions/chat";
import { matchJdAction } from "@/app/actions/matchJd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ChatMessage, JumpSection } from "@/types/ai";

type SubMode = "ask" | "jd";

const FOLLOW_UP_POOL = [
  "What does Ken do day-to-day?",
  "What technologies does he use most?",
  "Is he open to new roles?",
  "What's his most interesting project?",
];

const CHIPS = [
  "What does Ken do?",
  "What are his skills?",
  "How can I reach him?",
];

interface AIAssistantProps {
  onJumpToSection: (section: Exclude<JumpSection, null>) => void;
  pendingPrompt?: string | null;
  onConsumedPrompt?: () => void;
}

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `msg-${idCounter}`;
}

export function AIAssistant({ onJumpToSection, pendingPrompt, onConsumedPrompt }: AIAssistantProps) {
  const [subMode, setSubMode] = useState<SubMode>("ask");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [jdInput, setJdInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [followUp, setFollowUp] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");

  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: nextId(),
          role: "assistant",
          content: "Hi, I'm KF's assistant — ask me about experience, skills, or projects.",
          tag: "general",
          jumpSection: null,
          timestamp: Date.now(),
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, loading]);

  useEffect(() => {
    if (pendingPrompt) {
      sendChatMessage(pendingPrompt);
      onConsumedPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  function pickFollowUp(current: string | null): string {
    const options = FOLLOW_UP_POOL.filter((q) => q !== current);
    return options[Math.floor(Math.random() * options.length)];
  }

  async function sendChatMessage(textOverride?: string) {
    const text = (textOverride ?? chatInput).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { id: nextId(), role: "user", content: text, seen: false, timestamp: Date.now() };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setChatInput("");
    setLoading(true);
    setFollowUp(null);

    const res = await chatAction({
      messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
    });

    setMessages((prev) => markLastUserSeen(prev));
    setLoading(false);

    const botMsg: ChatMessage = {
      id: nextId(),
      role: "assistant",
      content: res.success ? res.reply ?? "" : res.error ?? "Sorry, I couldn't reach the assistant.",
      tag: res.success ? res.tag ?? null : "general",
      jumpSection: res.success ? res.jumpSection ?? null : null,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, botMsg]);
    if (res.success) setFollowUp(pickFollowUp(followUp));
  }

  async function sendJdMessage() {
    const text = jdInput.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: nextId(),
      role: "user",
      content: `Job description pasted (${text.length} chars)`,
      seen: false,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setJdInput("");
    setLoading(true);

    const res = await matchJdAction(text);

    setMessages((prev) => markLastUserSeen(prev));
    setLoading(false);

    setMessages((prev) => [
      ...prev,
      {
        id: nextId(),
        role: "assistant",
        content: res.success ? res.reply ?? "" : res.error ?? "Sorry, I couldn't reach the assistant.",
        tag: "general",
        jumpSection: res.success ? "experience" : null,
        timestamp: Date.now(),
      },
    ]);
  }

  function markLastUserSeen(msgs: ChatMessage[]): ChatMessage[] {
    const copy = [...msgs];
    for (let i = copy.length - 1; i >= 0; i--) {
      if (copy[i].role === "user") {
        copy[i] = { ...copy[i], seen: true };
        break;
      }
    }
    return copy;
  }

  function copyConversation() {
    const transcript = messages
      .map((m) => (m.role === "assistant" ? "KF Assistant: " : "You: ") + m.content)
      .join("\n\n");
    const done = () => {
      setCopyStatus("Copied!");
      setTimeout(() => setCopyStatus(""), 2000);
    };
    const fail = () => {
      setCopyStatus("Copy failed");
      setTimeout(() => setCopyStatus(""), 2000);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(transcript).then(done, fail);
    else fail();
  }

  function handleJump(section: JumpSection) {
    if (section) onJumpToSection(section as Exclude<JumpSection, null>);
  }

  const showChips = messages.length <= 1 && !loading;

  return (
    <div className="flex h-full w-full flex-col items-center bg-background text-foreground">
      <div className="flex min-h-0 w-full max-w-[720px] flex-1 flex-col px-4 pt-16 sm:px-6 sm:pt-20">
        <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-accent-kicker">
              Ask Ken — AI
            </div>
            <div className="text-sm opacity-70 sm:text-[15px]">
              Answers are generated from placeholder profile data for this mockup.
            </div>
          </div>
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <Button variant="secondary" size="sm" onClick={copyConversation}>
              Copy conversation
            </Button>
            <div className="h-[14px] text-[11px] opacity-60">{copyStatus}</div>
          </div>
        </div>

        <div className="mb-5 inline-flex w-fit border-2 border-foreground">
          <button
            type="button"
            onClick={() => setSubMode("ask")}
            className={`whitespace-nowrap border-r border-divider px-3 py-2 text-[11px] font-bold transition-colors sm:px-[18px] sm:py-[9px] sm:text-xs ${
              subMode === "ask"
                ? "bg-accent text-neutral-100"
                : "bg-transparent text-foreground hover:bg-foreground/5"
            }`}
          >
            Ask a question
          </button>
          <button
            type="button"
            onClick={() => setSubMode("jd")}
            className={`whitespace-nowrap px-3 py-2 text-[11px] font-bold transition-colors sm:px-[18px] sm:py-[9px] sm:text-xs ${
              subMode === "jd"
                ? "bg-accent text-neutral-100"
                : "bg-transparent text-foreground hover:bg-foreground/5"
            }`}
          >
            Match a job description
          </button>
        </div>

        <div ref={chatRef} className="flex flex-1 flex-col gap-3.5 overflow-y-auto pb-6">
          {messages.map((msg) => (
            <div key={msg.id} className="flex flex-col">
              <div className={`flex ${msg.role === "assistant" ? "items-end gap-2.5" : "justify-end"}`}>
                {msg.role === "assistant" && (
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center border-2 border-foreground bg-background">
                    <svg viewBox="0 0 64 64" width="16" height="16" fill="none" stroke="var(--color-text)" strokeWidth={4}>
                      <circle cx="32" cy="38" r="20" />
                      <circle cx="19" cy="15" r="7" />
                      <circle cx="46" cy="14" r="9" />
                      <circle cx="46" cy="14" r="4" />
                      <circle cx="25" cy="35" r="3" fill="var(--color-text)" />
                      <circle cx="39" cy="35" r="3" fill="var(--color-text)" />
                    </svg>
                  </div>
                )}
                <div className="flex max-w-[85%] flex-col gap-1.5 sm:max-w-[75%]">
                  <div
                    className={`px-3.5 py-2.5 text-sm ${
                      msg.role === "assistant" ? "bg-surface text-foreground" : "bg-accent text-neutral-100"
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.role === "assistant" && (msg.tag || msg.jumpSection) && (
                    <div className="flex items-center gap-2.5 pl-0.5">
                      {msg.tag && (
                        <div className="text-[10px] font-bold uppercase tracking-[0.05em] opacity-50">
                          {msg.tag}
                        </div>
                      )}
                      {msg.jumpSection && (
                        <button
                          type="button"
                          onClick={() => handleJump(msg.jumpSection ?? null)}
                          className="text-[11px] font-bold text-accent-kicker transition-colors hover:underline"
                        >
                          → Jump to {msg.jumpSection.charAt(0).toUpperCase() + msg.jumpSection.slice(1)}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              {msg.seen && (
                <div className="mr-0.5 mt-1 self-end text-[11px] opacity-50">Seen</div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center border-2 border-foreground bg-background">
                <svg viewBox="0 0 64 64" width="16" height="16" fill="none" stroke="var(--color-text)" strokeWidth={4}>
                  <circle cx="32" cy="38" r="20" />
                  <circle cx="19" cy="15" r="7" />
                  <circle cx="46" cy="14" r="9" />
                  <circle cx="46" cy="14" r="4" />
                </svg>
              </div>
              <div className="text-sm opacity-60">thinking…</div>
            </div>
          )}

          {showChips && (
            <div className="flex flex-wrap gap-2">
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendChatMessage(chip)}
                  className="whitespace-nowrap border border-accent px-3 py-1.5 text-xs text-accent-kicker transition-colors hover:bg-accent hover:text-neutral-100"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {followUp && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => sendChatMessage(followUp)}
                className="whitespace-nowrap bg-[var(--color-tint-bg)] px-3 py-1.5 text-xs text-[var(--color-tint-fg)] transition-colors hover:bg-accent hover:text-neutral-100"
              >
                {followUp}
              </button>
            </div>
          )}
        </div>
      </div>

      {subMode === "ask" ? (
        <div className="flex w-full max-w-[720px] gap-2.5 px-4 pb-8 pt-5 sm:px-6 sm:pb-10">
          <Input
            className="min-w-0 flex-1"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendChatMessage();
            }}
            placeholder="Ask about experience, skills, projects…"
          />
          <Button onClick={() => sendChatMessage()}>Send</Button>
        </div>
      ) : (
        <div className="flex w-full max-w-[720px] flex-col gap-2.5 px-4 pb-8 sm:px-6 sm:pb-10">
          <Textarea
            value={jdInput}
            onChange={(e) => setJdInput(e.target.value)}
            placeholder="Paste a job description — I'll highlight matching skills and experience…"
          />
          <Button onClick={sendJdMessage} className="w-fit">
            Match against profile
          </Button>
        </div>
      )}
    </div>
  );
}
