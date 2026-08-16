import { getProfile } from "@/lib/profile";

export function About() {
  const { personal } = getProfile();
  return (
    <div id="about" className="scroll-mt-10 grid grid-cols-12 gap-6 border-b-2 border-divider px-6 py-14 sm:px-10 md:py-20">
      <div className="col-span-12 md:col-span-3">
        <div className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-accent-kicker">
          02 — About
        </div>
        <h2>About</h2>
      </div>
      <div className="col-span-12 whitespace-pre-line text-base leading-[1.75] opacity-85 sm:text-[17px] md:col-span-9">
        {personal.bioLong}
      </div>
    </div>
  );
}
