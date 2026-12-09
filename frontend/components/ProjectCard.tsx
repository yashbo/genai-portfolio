import type { Project } from "@/lib/api";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-emerald-500/50">
      <h3 className="text-lg font-semibold">{project.name}</h3>
      <p className="mt-2 flex-1 text-sm text-zinc-400">{project.summary}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {project.tags.map((t) => (
          <li key={t} className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300">{t}</li>
        ))}
      </ul>
      <div className="mt-4 flex gap-4 text-sm">
        {project.repo && <a className="text-emerald-400 hover:underline" href={project.repo} target="_blank" rel="noreferrer">Code</a>}
        {project.demo && <a className="text-emerald-400 hover:underline" href={project.demo} target="_blank" rel="noreferrer">Live demo</a>}
      </div>
    </article>
  );
}
