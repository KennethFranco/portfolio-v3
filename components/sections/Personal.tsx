"use client";

import { SpotifyWidget } from "@/components/sections/personal/SpotifyWidget";
import { HevyWidget } from "@/components/sections/personal/HevyWidget";

const ROWS = [
  {
    label: "GF",
    content: (
      <p className="text-sm leading-relaxed opacity-80">
        Mandatory GF Section!
      </p>
    ),
  },
  {
    label: "Lifting",
    content: (
      <div className="flex flex-col gap-3">
        <p className="text-sm leading-relaxed opacity-80">
          Trying to make up for sitting at my desk all day long.
        </p>
        <HevyWidget />
      </div>
    ),
  },
  {
    label: "Music",
    content: (
      <div className="flex flex-col gap-3">
        <p className="text-sm leading-relaxed opacity-80">
          Almost always listening to something! Feel free to judge my taste.
        </p>
        <SpotifyWidget />
      </div>
    ),
  },
  {
    label: "Gaming",
    content: (
      <p className="text-sm leading-relaxed opacity-80">
        When I need to unwind, it's usually an online game with friends — casual most nights,
        competitive when the mood strikes.
      </p>
    ),
  },
];

export function Personal() {
  return (
    <div
      id="personal"
      className="scroll-mt-10 border-b-2 border-divider px-6 py-14 sm:px-10 md:py-20"
    >
      <div className="mb-8 md:mb-10">
        <div className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-accent-kicker">
          05 — Off the clock
        </div>
        <h2 className="mb-3">Off the clock</h2>
        <p className="max-w-[520px] text-sm leading-relaxed opacity-70 sm:text-[15px]">
          Here are just some of the things that keep me sane and motivated when I&apos;m off the clock!
        </p>
        <p className="mt-2 font-mono text-xs opacity-50">Directly integrated with Hevy and Spotify API.</p>
      </div>
      {ROWS.map((row, i) => (
        <div
          key={row.label}
          className={`grid grid-cols-12 gap-3 border-t-2 border-divider py-6 sm:gap-6 sm:py-7 ${
            i === ROWS.length - 1 ? "border-b-2" : ""
          }`}
        >
          <div className="col-span-12 text-[13px] font-bold text-neutral-700 md:col-span-2">
            {row.label}
          </div>
          <div className="col-span-12 md:col-span-10">{row.content}</div>
        </div>
      ))}
    </div>
  );
}
