"use client";

import { useEffect, useRef, useState } from "react";
import { defaultFs, executeCommand, tabComplete } from "@/lib/terminal";
import type { FSNode, TerminalHistoryEntry } from "@/types/terminal";

const FS_KEY = "kf_terminal_fs_v1";

const BOOT_LINES = [
  "Booting kenfran.co terminal...",
  "Loading profile... done.",
  "Connecting guest session... done.",
  "Welcome. Type 'help' to see available commands.",
];

export function Terminal() {
  const [fs, setFs] = useState<FSNode>(defaultFs());
  const [cwd, setCwd] = useState<string[]>(["home", "guest"]);
  const [history, setHistory] = useState<TerminalHistoryEntry[]>([]);
  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [, setCmdHistoryIndex] = useState(-1);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [booted, setBooted] = useState(false);

  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(FS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.fs && parsed?.cwd) {
          setFs(parsed.fs);
          setCwd(parsed.cwd);
        }
      }
    } catch {
      // ignore malformed/unavailable localStorage
    }
    if (!booted) {
      setBooted(true);
      setHistory(BOOT_LINES.map((line) => ({ cmd: null, output: line })));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [history]);

  function persist(nextFs: FSNode, nextCwd: string[]) {
    try {
      localStorage.setItem(FS_KEY, JSON.stringify({ fs: nextFs, cwd: nextCwd }));
    } catch {
      // ignore
    }
  }

  function runCommand(raw: string) {
    const cmd = raw.trim();
    if (!cmd) return;
    setCmdHistory((h) => [...h, cmd]);
    setCmdHistoryIndex(-1);
    setInput("");

    const result = executeCommand(cmd, fs, cwd, cmdHistory);

    if (result.clear) {
      setHistory([]);
      return;
    }
    if (result.themeToggled) {
      setTheme((t) => (t === "dark" ? "light" : "dark"));
    }

    setFs(result.fs);
    setCwd(result.cwd);
    persist(result.fs, result.cwd);

    setHistory((h) => [...h, { cmd, output: result.output, links: result.links }]);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      runCommand(input);
    } else if (e.key === "Tab") {
      e.preventDefault();
      setInput((val) => tabComplete(val, fs, cwd));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCmdHistoryIndex((idx) => {
        const next = Math.min(idx + 1, cmdHistory.length - 1);
        if (next < 0) return idx;
        setInput(cmdHistory[cmdHistory.length - 1 - next]);
        return next;
      });
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setCmdHistoryIndex((idx) => {
        const next = idx - 1;
        if (next < 0) {
          setInput("");
          return -1;
        }
        setInput(cmdHistory[cmdHistory.length - 1 - next]);
        return next;
      });
    }
  }

  const isDark = theme === "dark";

  return (
    <div
      className="flex h-full w-full flex-col pt-16 font-mono sm:pt-20"
      style={{
        background: isDark ? "#0e1210" : "var(--color-bg)",
        color: isDark ? "#d9f7e2" : "var(--color-text)",
      }}
      onClick={() => inputRef.current?.focus()}
    >
      <div
        className="flex items-center justify-between gap-3 border-b-2 px-4 py-3 text-xs sm:px-5 sm:py-3.5 sm:text-[13px]"
        style={{ borderColor: isDark ? "rgba(217,247,226,0.25)" : "var(--color-divider)" }}
      >
        <div className="min-w-0 flex-shrink truncate font-bold">
          kenfran.co — terminal (/{cwd.join("/")})
        </div>
        <div className="hidden flex-shrink-0 opacity-60 sm:block">
          tab: complete · ↑↓: history · type &apos;help&apos;
        </div>
      </div>

      <div ref={bodyRef} className="flex-1 overflow-y-auto p-4 text-sm leading-[1.7] sm:p-5">
        {history.map((entry, i) => (
          <div key={i} className="mb-3.5">
            {entry.cmd && (
              <div className="font-bold" style={{ color: isDark ? "#7cffa0" : "var(--color-accent-700)" }}>
                guest@kenfran:~$ {entry.cmd}
              </div>
            )}
            <div className="whitespace-pre-wrap opacity-85">{entry.output}</div>
            {entry.links?.map((lnk) => (
              <div key={lnk.href}>
                <a
                  href={lnk.href}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                  style={{ color: isDark ? "#7cffa0" : "var(--color-accent-700)" }}
                >
                  → {lnk.label}
                </a>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div
        className="flex items-center gap-2 border-t-2 px-4 py-3 text-sm sm:px-5 sm:py-3.5"
        style={{ borderColor: isDark ? "rgba(217,247,226,0.25)" : "var(--color-divider)" }}
      >
        <div
          className="flex-shrink-0 font-bold"
          style={{ color: isDark ? "#7cffa0" : "var(--color-accent-700)" }}
        >
          guest@kenfran:~$
        </div>
        <input
          ref={inputRef}
          className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none"
          style={{ color: isDark ? "#d9f7e2" : "var(--color-text)", caretColor: isDark ? "#7cffa0" : "var(--color-accent)" }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          placeholder="type a command... (try 'help')"
        />
      </div>
    </div>
  );
}
