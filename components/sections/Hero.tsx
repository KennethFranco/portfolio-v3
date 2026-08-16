import { getProfile } from "@/lib/profile";
import { Button } from "@/components/ui/button";
import { StatsRow } from "@/components/sections/Stats";

interface HeroProps {
  onTldr?: () => void;
}

export function Hero({ onTldr }: HeroProps) {
  const { personal } = getProfile();
  return (
    <div className="grid grid-cols-12 gap-6 border-b-2 border-divider px-6 py-14 sm:px-10 md:py-24">
      <div className="col-span-12 md:col-span-7">
        <div className="mb-4 text-[13px] font-bold uppercase tracking-[0.08em] text-accent-kicker sm:mb-5">
          01 — Intro
        </div>
        <h1 className="mb-6 text-[36px] font-black leading-[1.1] sm:text-[48px] md:text-[64px] md:leading-[1.05]">
          {personal.heroHeadline}
        </h1>
        <p className="mb-8 hidden max-w-[520px] text-base leading-[1.65] opacity-80 sm:text-lg md:block">
          {personal.bio}
        </p>
        <div className="hidden flex-wrap items-center gap-3 md:flex">
          <Button variant="default">Get in touch</Button>
          <Button variant="secondary" onClick={onTldr}>
            In a rush? Get a TLDR
          </Button>
        </div>
      </div>
      <div className="col-span-12 md:hidden">
        <StatsRow />
      </div>
      <div className="col-span-12 md:col-span-5">
        <div className="aspect-[3/4] w-full overflow-hidden border-2 border-foreground">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/portrait.jpeg"
            alt={`Portrait photo of ${personal.name}`}
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
