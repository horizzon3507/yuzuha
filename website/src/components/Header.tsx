import { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';
import { HeaderSearch } from './HeaderSearch';
import type { MassiveDocPage } from '../data/massiveDocs.generated';

const LANDING_NAV = [
  ['Editor', 'editor'],
  ['Bases', 'bases'],
  ['Módulos', 'modulos'],
  ['CLI', 'cli'],
] as const;

const DOCS_NAV = [
  ['Yuzuha', 'yuzuha/quickstart'],
  ['Function mode', 'yuzuha/function-mode'],
  ['Functions', 'functions/index'],
  ['Changelog', 'changelog/index'],
] as const;

export function Header({
  view,
  onGoHome,
  onGoSection,
  onGoDocs,
  query,
  onQueryChange,
  searchResults,
  onSelectSearchResult,
}: {
  view: 'landing' | 'docs';
  onGoHome: () => void;
  onGoSection: (id: string) => void;
  onGoDocs: (slug?: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  searchResults: MassiveDocPage[] | null;
  onSelectSearchResult: (slug: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [view]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const mobileItems: { label: string; action: () => void }[] = view === 'landing'
    ? [
        ...LANDING_NAV.map(([label, id]) => ({ label, action: () => onGoSection(id) })),
        { label: 'Documentação', action: () => onGoDocs() },
      ]
    : [
        { label: 'Início', action: onGoHome },
        ...DOCS_NAV.map(([label, slug]) => ({ label, action: () => onGoDocs(slug) })),
      ];

  const runMobileAction = (action: () => void) => {
    setMenuOpen(false);
    action();
  };

  return (
    <>
      {menuOpen && (
        <button
          type="button"
          aria-label="Fechar menu"
          className="fixed inset-0 z-40 cursor-default lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <header className="fixed top-0 left-0 z-50 w-full border-b border-[var(--line-soft)] bg-[#14120b]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="page-container relative flex h-[var(--header-height)] items-center gap-4">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 text-[var(--ink)]"
          aria-label="Yuzuha, voltar ao início"
        >
          <BrandMark className="h-5 w-5" />
          <span className="text-[15px] font-medium tracking-[-0.01em]">yuzuha</span>
        </a>

        <nav
          aria-label="Navegação principal"
          className={`hidden items-center gap-6 text-sm text-[var(--muted)] lg:flex ${
            view === 'docs' ? 'ml-6' : 'absolute left-1/2 -translate-x-1/2'
          }`}
        >
          {view === 'landing' ? (
            <>
              {LANDING_NAV.map(([label, id]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onGoSection(id);
                  }}
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  {label}
                </a>
              ))}
              <button type="button" onClick={() => onGoDocs()} className="transition-colors hover:text-[var(--ink)]">
                Docs
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={onGoHome} className="transition-colors hover:text-[var(--ink)]">
                Início
              </button>
              {DOCS_NAV.map(([label, slug]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => onGoDocs(slug)}
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  {label}
                </button>
              ))}
            </>
          )}
        </nav>

        <div className="relative ml-auto flex items-center gap-2">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="h-11 rounded-full border border-[var(--line)] bg-[var(--surface-3)] px-3 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--line-strong)] hover:bg-[var(--surface-4)] lg:hidden"
          >
            Menu
          </button>
          {view === 'docs' && (
            <HeaderSearch value={query} onChange={onQueryChange} results={searchResults} onSelectResult={onSelectSearchResult} />
          )}
          {view === 'landing' ? (
            <button type="button" onClick={() => onGoDocs()} className="btn-primary hidden min-[360px]:inline-flex">
              <span className="sm:hidden">Docs</span>
              <span className="hidden sm:inline">Documentação</span>
            </button>
          ) : (
            <button type="button" onClick={onGoHome} className="btn-primary hidden min-[360px]:inline-flex">
              <span className="sm:hidden">Voltar</span>
              <span className="hidden sm:inline">Voltar ao site</span>
            </button>
          )}
        </div>

        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Navegação móvel"
            className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] shadow-xl shadow-black/30 lg:hidden"
          >
            {mobileItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => runMobileAction(item.action)}
                className="block min-h-11 w-full border-b border-[var(--line-soft)] px-4 py-3 text-left text-sm text-[var(--ink)] transition-colors last:border-b-0 hover:bg-[var(--surface-2)]"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
        </div>
      </header>
    </>
  );
}
