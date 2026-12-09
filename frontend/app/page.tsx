import ChatWidget from "@/components/ChatWidget";
import ProjectCard from "@/components/ProjectCard";
import Section from "@/components/Section";
import { getProfile } from "@/lib/api";

export default async function Home() {
  const profile = await getProfile();

  if (!profile) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-24 text-zinc-400">
        Couldn&apos;t load the portfolio content. Is the backend running at NEXT_PUBLIC_API_URL?
      </main>
    );
  }

  const featured = profile.projects.filter((p) => p.featured);
  const others = profile.projects.filter((p) => !p.featured);

  return (
    <>
      <nav className="sticky top-0 z-10 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4 text-sm">
          <span className="font-semibold">{profile.name}</span>
          <div className="flex gap-5 text-zinc-400">
            <a href="#projects" className="hover:text-zinc-100">Projects</a>
            <a href="#experience" className="hover:text-zinc-100">Experience</a>
            <a href="#skills" className="hover:text-zinc-100">Skills</a>
            <a href="#contact" className="hover:text-zinc-100">Contact</a>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-6">
        <header className="py-24">
          <p className="text-emerald-400">Hi, I&apos;m</p>
          <h1 className="mt-2 text-5xl font-bold tracking-tight sm:text-6xl">{profile.name}</h1>
          <p className="mt-4 text-xl text-zinc-300">{profile.headline}</p>
          <p className="mt-6 max-w-2xl text-zinc-400">{profile.summary}</p>
          <div className="mt-8 flex gap-4">
            {Object.entries(profile.links)
              .filter(([, url]) => url)
              .map(([label, url]) => (
                <a key={label} href={label === "email" ? `mailto:${url}` : url} target="_blank" rel="noreferrer"
                   className="rounded-lg border border-zinc-800 px-4 py-2 text-sm capitalize hover:border-emerald-500/50">
                  {label}
                </a>
              ))}
          </div>
        </header>

        <Section id="projects" title="Featured projects">
          <div className="grid gap-5 sm:grid-cols-2">
            {featured.map((p) => <ProjectCard key={p.name} project={p} />)}
          </div>
          {others.length > 0 && (
            <>
              <h3 className="mb-4 mt-10 text-zinc-400">More projects</h3>
              <div className="grid gap-5 sm:grid-cols-3">
                {others.map((p) => <ProjectCard key={p.name} project={p} />)}
              </div>
            </>
          )}
        </Section>

        <Section id="experience" title="Experience">
          <ol className="space-y-6">
            {profile.experience.map((e) => (
              <li key={`${e.company}-${e.role}`} className="border-l border-zinc-800 pl-5">
                <p className="font-semibold">{e.role} · {e.company}</p>
                <p className="text-sm text-zinc-500">{e.period}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-400">
                  {e.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </li>
            ))}
          </ol>
          <h3 className="mb-4 mt-10 text-zinc-400">Education</h3>
          {profile.education.map((ed) => (
            <p key={ed.school} className="text-sm"><span className="font-semibold">{ed.degree}</span>, {ed.school} <span className="text-zinc-500">{ed.period}</span></p>
          ))}
        </Section>

        <Section id="skills" title="Skills">
          <dl className="grid gap-6 sm:grid-cols-2">
            {Object.entries(profile.skills).map(([group, items]) => (
              <div key={group}>
                <dt className="mb-2 font-semibold">{group}</dt>
                <dd className="flex flex-wrap gap-2">
                  {items.map((s) => <span key={s} className="rounded-md bg-zinc-900 px-2.5 py-1 text-sm text-zinc-300">{s}</span>)}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="contact" title="Contact">
          <p className="text-zinc-400">Open to roles and collaborations in web development and GenAI. Reach out through any of the links above, or ask the AI assistant.</p>
        </Section>

        <footer className="py-10 text-sm text-zinc-600">© {new Date().getFullYear()} {profile.name}</footer>
      </main>

      <ChatWidget />
    </>
  );
}
