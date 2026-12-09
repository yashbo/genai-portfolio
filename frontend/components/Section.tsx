export default function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 py-12">
      <h2 className="mb-6 text-sm font-semibold uppercase tracking-widest text-emerald-400">{title}</h2>
      {children}
    </section>
  );
}
