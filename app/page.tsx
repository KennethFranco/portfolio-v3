"use client";

import { useState } from "react";
import { Header, type Mode } from "@/components/Header";
import { Sidebar } from "@/components/sections/Sidebar";
import { Hero } from "@/components/sections/Hero";
import { Stats } from "@/components/sections/Stats";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Education } from "@/components/sections/Education";
import { Personal } from "@/components/sections/Personal";
import { Contact } from "@/components/sections/Contact";
import { Terminal } from "@/components/terminal/Terminal";
import { AIAssistant } from "@/components/ai/AIAssistant";
import type { JumpSection } from "@/types/ai";

const PANEL_TRANSITION =
  "absolute inset-0 transition-[opacity,transform] duration-300 ease-out";

function panelClass(active: boolean) {
  return active
    ? `${PANEL_TRANSITION} z-20 translate-y-0 opacity-100`
    : `${PANEL_TRANSITION} z-0 translate-y-1 opacity-0 pointer-events-none`;
}

export default function Page() {
  const [mode, setMode] = useState<Mode>("default");
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);

  function handleJumpSection(section: Exclude<JumpSection, null>) {
    setMode("default");
    setTimeout(() => {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 320);
  }

  function handleTldr() {
    setPendingAiPrompt("Give me a TLDR of your background.");
    setMode("ai");
  }

  return (
    <div className="relative h-dvh overflow-hidden">
      <Header activeMode={mode} onModeChange={setMode} />

      <div className={`${panelClass(mode === "default")} scroll-smooth overflow-y-auto`}>
        <div className="flex w-full flex-col bg-background text-foreground md:flex-row">
          <Sidebar onTldr={handleTldr} />
          <div className="min-w-0 flex-1">
            <Hero onTldr={handleTldr} />
            <Stats />
            <About />
            <Experience />
            <Education />
            <Personal />
            <Contact />
          </div>
        </div>
      </div>

      <div className={panelClass(mode === "terminal")}>
        <Terminal />
      </div>

      <div className={panelClass(mode === "ai")}>
        <AIAssistant
          onJumpToSection={handleJumpSection}
          pendingPrompt={pendingAiPrompt}
          onConsumedPrompt={() => setPendingAiPrompt(null)}
        />
      </div>
    </div>
  );
}
