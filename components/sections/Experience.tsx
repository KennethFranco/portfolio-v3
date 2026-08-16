import { getProfile } from "@/lib/profile";
import { Badge } from "@/components/ui/badge";

export function Experience() {
  const { experience } = getProfile();
  return (
    <div id="experience" className="scroll-mt-10 border-b-2 border-divider px-6 py-14 sm:px-10 md:py-20">
      <div className="mb-8 grid grid-cols-12 gap-6 md:mb-10">
        <div className="col-span-12 md:col-span-3">
          <div className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-accent-kicker">
            03 — Experience
          </div>
          <h2>Work experience</h2>
        </div>
      </div>
      {experience.map((job, i) => (
        <a
          key={job.id}
          href={job.url}
          target="_blank"
          rel="noreferrer"
          className={`grid grid-cols-12 gap-3 border-t-2 border-divider py-6 text-foreground transition-colors hover:bg-foreground/5 sm:gap-6 sm:py-7 ${
            i === experience.length - 1 ? "border-b-2" : ""
          }`}
        >
          <div className="col-span-12 text-[13px] font-bold text-neutral-700 md:col-span-2">
            {job.period}
          </div>
          <div className="col-span-12 md:col-span-4">
            <div className="text-xl font-black">{job.role}</div>
            <div className="text-sm font-bold opacity-60">{job.company}</div>
          </div>
          <div className="col-span-12 text-sm leading-relaxed opacity-80 md:col-span-6">
            {job.description}
            <div className="mt-3 flex flex-wrap gap-2">
              {job.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
