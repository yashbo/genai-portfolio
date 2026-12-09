export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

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

export async function getProfile(): Promise<Profile | null> {
  try {
    const res = await fetch(`${API_URL}/api/profile`, { next: { revalidate: 300 } });
    return res.ok ? res.json() : null;
  } catch {
    return null;
  }
}
