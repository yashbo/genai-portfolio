import profileData from "../../backend/data/profile.json";

// Empty in production: the site and the API share one origin.
// For local dev against `uvicorn` on another port, set NEXT_PUBLIC_API_URL.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export type Project = {
  name: string;
  repo?: string;
  demo?: string;
  summary: string;
  tags: string[];
  featured?: boolean;
};

export type Experience = { company: string; role: string; period: string; highlights: string[] };
export type Education = { school: string; degree: string; period: string; details: string };

export type Profile = {
  name: string;
  headline: string;
  location: string;
  summary: string;
  links: Record<string, string>;
  education: Education[];
  experience: Experience[];
  skills: Record<string, string[]>;
  projects: Project[];
  achievements: string[];
};

// Read at build time from the same file the AI assistant uses.
export function getProfile(): Profile {
  return profileData as Profile;
}
