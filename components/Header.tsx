"use client";

import { ThemeToggle } from "@/components/ThemeToggle";

export type Mode = "default" | "terminal" | "ai";

interface HeaderProps {
  activeMode: Mode;
  onModeChange: (mode: Mode) => void;
}

const MODES: { key: Mode; label: string }[] = [
  { key: "default", label: "default" },
  { key: "terminal", label: "terminal" },
  { key: "ai", label: "ai" },
];

export function Header({ activeMode, onModeChange }: HeaderProps) {
  return (
    <div className="pointer-events-none sticky top-3 z-50 grid grid-cols-[1fr_auto_1fr] items-start gap-2 px-3 sm:top-4 sm:gap-4 sm:px-4">
      <div />
      <div className="pointer-events-auto inline-flex justify-self-center border-2 border-foreground bg-background shadow-md">
        {MODES.map((mode) => (
          <button
            key={mode.key}
            type="button"
            aria-pressed={activeMode === mode.key}
            onClick={() => onModeChange(mode.key)}
            className={`border-r border-divider px-3 py-2 font-heading text-xs font-bold transition-colors duration-200 last:border-r-0 sm:px-[18px] sm:py-[9px] sm:text-[13px] ${
              activeMode === mode.key
                ? "bg-accent text-neutral-100"
                : "bg-transparent text-foreground hover:bg-foreground/5"
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>
      <div className="pointer-events-auto justify-self-end">
        <ThemeToggle />
      </div>
    </div>
  );
}
