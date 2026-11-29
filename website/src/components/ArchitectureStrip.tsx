import { ARCHITECTURE_LAYERS } from '../data/yuzuha';

export function ArchitectureStrip() {
  return (
    <section id="arquitetura" className="page-section" data-reveal>
      <div className="page-container">
        <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <h2 className="type-section text-[var(--ink)]">Camadas desacopladas.</h2>
          <p className="font-mono-code text-xs text-[var(--muted)]">
            validado por <span className="text-[var(--accent)]">npm run check:architecture</span>
          </p>
        </div>

        <div className="border-y border-[var(--line)]">
          {ARCHITECTURE_LAYERS.map((item) => (
            <div
              key={item.layer}
              className="grid gap-2 border-b border-[var(--line-soft)] py-5 last:border-b-0 md:grid-cols-12 md:items-baseline"
            >
              <div className="font-mono-code text-xs text-[var(--accent)] md:col-span-3">{item.layer}</div>
              <div className="type-card text-[var(--ink)] md:col-span-4">{item.title}</div>
              <p className="text-sm leading-relaxed text-[var(--muted)] md:col-span-5">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
