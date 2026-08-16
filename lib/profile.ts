import profileData from "@/data/profile.json";

export interface Stat {
  label: string;
  value: string;
}

export interface Personal {
  name: string;
  title: string;
  email: string;
  bio: string;
  bioLong: string;
  heroHeadline: string;
  stats: Stat[];
  socials: {
    github: string;
    linkedin: string;
  };
}

export interface Experience {
  id: string;
  period: string;
  company: string;
  role: string;
  description: string;
  tags: string[];
  url?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  period: string;
  description?: string;
  url?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  stack: string[];
  demoUrl: string;
  repoUrl: string;
}

export type Skill = string;

export interface Profile {
  personal: Personal;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
}

export function getProfile(): Profile {
  return profileData as Profile;
}
