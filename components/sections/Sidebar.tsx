import { Mail } from "lucide-react";
import { getProfile } from "@/lib/profile";
import { Logo } from "@/components/Logo";
import { GithubIcon, LinkedinIcon } from "@/components/icons/BrandIcons";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "#about", label: "01 — About" },
  { href: "#experience", label: "02 — Experience" },
  { href: "#education", label: "03 — Education" },
  { href: "#personal", label: "04 — Off the clock" },
  { href: "#contact", label: "05 — Contact" },
];

interface SidebarProps {
  onTldr?: () => void;
}

export function Sidebar({ onTldr }: SidebarProps) {
  const { personal } = getProfile();
  return (
    <div className="flex w-full flex-shrink-0 flex-col gap-6 border-b-2 border-divider px-6 py-10 sm:gap-8 sm:px-8 md:h-dvh md:w-[340px] md:self-start md:border-b-0 md:border-r-2 md:px-10 md:py-16 md:sticky md:top-0">
      <Logo />
      <div>
        <div className="mb-2 text-[30px] font-heading font-black leading-[1.15]">
          {personal.name}
        </div>
        <div className="text-[15px] font-bold text-accent-kicker">{personal.title}</div>
      </div>
      <div className="flex flex-wrap items-center gap-3 md:hidden">
        <Button variant="default">Get in touch</Button>
        <Button variant="secondary" onClick={onTldr}>
          In a rush? Get a TLDR
        </Button>
      </div>
      <p className="text-sm leading-relaxed opacity-75 md:hidden">{personal.bio}</p>
      <nav className="mt-4 flex flex-col gap-3.5 text-sm font-bold">
        {NAV.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <div className="mt-auto flex gap-3 pt-6">
        <a
          href={personal.socials.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          className="flex h-9 w-9 items-center justify-center border border-divider hover:border-foreground hover:text-accent"
        >
          <GithubIcon className="h-4 w-4" />
        </a>
        <a
          href={personal.socials.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
          className="flex h-9 w-9 items-center justify-center border border-divider hover:border-foreground hover:text-accent"
        >
          <LinkedinIcon className="h-4 w-4" />
        </a>
        <a
          href={`mailto:${personal.email}`}
          aria-label="Email"
          className="flex h-9 w-9 items-center justify-center border border-divider hover:border-foreground hover:text-accent"
        >
          <Mail className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
