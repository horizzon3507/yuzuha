import { RUNTIME_MODULES } from '../data/yuzuha';

const MODULE_DOC_SLUGS: Record<string, string> = {
  moderacao: 'yuzuha/native',
  dados: 'yuzuha/storage',
  musica: 'yuzuha/music',
  canvas: 'yuzuha/canvas',
  agendamento: 'yuzuha/scheduler',
  sdk: 'yuzuha/api',
};

export function ModulesSection({ onOpenDocs }: { onOpenDocs: (slug?: string) => void }) {
  return (
    <section id="modulos" className="page-section" data-reveal>
      <div className="page-container">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="type-section text-[var(--ink)]">
              Tudo o que o bot precisa no mesmo pacote.
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--muted)]">
              Moderação, persistência, música, imagem, agendamento e acesso direto ao SDK do Fluxer.
            </p>
          </div>
          <button type="button" onClick={() => onOpenDocs('yuzuha/quickstart')} className="btn-tertiary self-start text-sm font-medium md:self-auto">
            Explorar documentação →
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {RUNTIME_MODULES.map((mod) => (
            <article key={mod.id} className="surface-card surface-card-hover flex min-h-[232px] flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between font-mono-code text-[11px]">
                  <span className="text-[var(--accent)]">{mod.eyebrow}</span>
                  <span className="text-[var(--faint)]">{mod.meta}</span>
                </div>
                <h3 className="type-card mt-4 text-[var(--ink)]">{mod.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {mod.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--line-soft)] pt-3.5">
                <button
                  type="button"
                  onClick={() => onOpenDocs(MODULE_DOC_SLUGS[mod.id] ?? 'yuzuha/native')}
                  className="btn-tertiary text-sm"
                >
                  Ler na documentação →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
