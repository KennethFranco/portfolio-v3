import { getProfile } from "@/lib/profile";

export function Contact() {
  const { personal } = getProfile();
  return (
    <div id="contact" className="scroll-mt-10 flex flex-col gap-6 bg-accent px-6 py-16 text-neutral-100 sm:px-10 md:py-24">
      <div className="text-[13px] font-bold uppercase tracking-[0.08em]">06 — Contact</div>
      <h2 className="max-w-[560px] text-[32px] font-black leading-[1.15] sm:text-[40px] md:text-[48px] md:leading-[1.1]">
        Building something in healthcare or AI? Let&apos;s talk.
      </h2>
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
        <a
          href={`mailto:${personal.email}`}
          className="inline-flex items-center justify-center bg-neutral-100 px-[17px] py-2 font-heading text-sm font-extrabold text-accent-700 transition-colors hover:bg-neutral-300"
        >
          Send an email
        </a>
        <div className="text-[15px] font-bold">{personal.email}</div>
      </div>
    </div>
  );
}
