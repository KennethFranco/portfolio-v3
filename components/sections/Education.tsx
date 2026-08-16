import { getProfile } from "@/lib/profile";

export function Education() {
  const { education } = getProfile();
  return (
    <div id="education" className="scroll-mt-10 border-b-2 border-divider px-6 py-14 sm:px-10 md:py-20">
      <div className="mb-8 grid grid-cols-12 gap-6 md:mb-10">
        <div className="col-span-12 md:col-span-3">
          <div className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-accent-kicker">
            04 — Education
          </div>
          <h2>Education</h2>
        </div>
      </div>
      {education.map((entry, i) => (
        <a
          key={entry.id}
          href={entry.url}
          target="_blank"
          rel="noreferrer"
          className={`grid grid-cols-12 gap-3 border-t-2 border-divider py-6 text-foreground transition-colors hover:bg-foreground/5 sm:gap-6 sm:py-7 ${
            i === education.length - 1 ? "border-b-2" : ""
          }`}
        >
          <div className="col-span-12 text-[13px] font-bold text-neutral-700 md:col-span-2">
            {entry.period}
          </div>
          <div className="col-span-12 md:col-span-4">
            <div className="text-xl font-black">{entry.degree}</div>
            <div className="text-sm font-bold opacity-60">{entry.institution}</div>
          </div>
          {entry.description && (
            <div className="col-span-12 text-sm leading-relaxed opacity-80 md:col-span-6">
              {entry.description}
            </div>
          )}
        </a>
      ))}
    </div>
  );
}
