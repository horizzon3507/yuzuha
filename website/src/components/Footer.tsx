import { YUZUHA_META } from '../data/yuzuha';
import { BrandMark } from './BrandMark';

export function Footer({
  onGoHome,
  onGoSection,
  onGoDocs,
}: {
  onGoHome: () => void;
  onGoSection: (id: string) => void;
  onGoDocs: (slug?: string) => void;
}) {
  const groups = [
    {
      title: 'Produto',
      items: [
        { label: 'Início', action: onGoHome },
        { label: 'Bases', action: () => onGoSection('bases') },
        { label: 'Módulos', action: () => onGoSection('modulos') },
        { label: 'CLI', action: () => onGoSection('cli') },
      ],
    },
    {
      title: 'Documentação',
      items: [
        { label: 'Guia inicial', action: () => onGoDocs('yuzuha/quickstart') },
        { label: 'Comandos', action: () => onGoDocs('yuzuha/native') },
        { label: 'Function mode', action: () => onGoDocs('yuzuha/function-mode') },
        { label: 'Testes', action: () => onGoDocs('yuzuha/testing') },
      ],
    },
    {
      title: 'Pacote',
      items: [
        { label: 'npm', href: YUZUHA_META.npmUrl, external: true },
        { label: 'GitHub', href: YUZUHA_META.repoUrl, external: true },
        { label: 'Issues', href: `${YUZUHA_META.repoUrl}/issues`, external: true },
      ],
    },
  ];

  return (
    <footer className="border-t border-[var(--line-soft)] bg-[var(--surface)] py-12">
      <div className="page-container">
        <nav className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-5" aria-label="Rodapé">
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <BrandMark className="h-5 w-5" />
              <span className="text-sm font-medium text-[var(--ink)]">yuzuha</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--muted)]">
              Framework TypeScript para bots do Fluxer com scripts integrados e testes offline.
            </p>
          </div>

          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="pb-2 text-sm font-medium text-[var(--muted)]">{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item.label}>
                    {'action' in item ? (
                      <button
                        type="button"
                        onClick={item.action}
                        className="inline-block py-3 text-sm lg:py-1.5 text-[var(--ink)] transition-colors hover:text-[var(--muted)]"
                      >
                        {item.label}
                      </button>
                    ) : (
                      <a
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noreferrer' : undefined}
                        className="inline-block py-3 text-sm lg:py-1.5 text-[var(--ink)] transition-colors hover:text-[var(--muted)]"
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-[var(--line-soft)] pt-5 text-xs text-[var(--faint)] sm:flex-row">
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>&copy; 2026 Yuzuha (v{YUZUHA_META.version}, {YUZUHA_META.license})</span>
            {__LAST_COMMIT__ && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={YUZUHA_META.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-code text-[var(--muted)] underline decoration-[var(--line-strong)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:decoration-[var(--ink)]"
                  title="Último commit · abrir repositório"
                >
                  {__LAST_COMMIT__}
                </a>
              </>
            )}
          </span>
          <span>{YUZUHA_META.fluxer}, {YUZUHA_META.node}</span>
        </div>
      </div>
    </footer>
  );
}
