import { useCallback, useEffect, useMemo, useState } from 'react';
import { MASSIVE_DOC_PAGES, MASSIVE_DOC_STATS, type DocsTab } from '../data/massiveDocs.generated';
import { searchDocPages } from '../lib/docsSearch';
import { DocsSidebar } from './DocsSidebar';
import { Inline, Markdown } from './Markdown';

const TABS: { id: DocsTab; label: string; defaultSlug: string; description: string }[] = [
  { id: 'yuzuha', label: 'Yuzuha', defaultSlug: 'yuzuha/quickstart', description: 'Framework, function mode, CLI, testes e infraestrutura' },
  { id: 'functions', label: 'Functions', defaultSlug: 'functions/index', description: `${MASSIVE_DOC_STATS.functions} funções, uma página por função` },
  { id: 'changelog', label: 'Changelog', defaultSlug: 'changelog/index', description: 'Histórico completo de versões' },
];

const TAB_LABELS: Record<string, string> = Object.fromEntries(TABS.map((tab) => [tab.id, tab.label]));

const LEGACY_SLUGS: Record<string, string> = {
  inicio: 'yuzuha/quickstart',
  comandos: 'yuzuha/native',
  'function-mode': 'yuzuha/function-mode',
  'funcoes-referencia': 'functions/index',
  moderacao: 'yuzuha/native',
  dados: 'yuzuha/storage',
  testes: 'yuzuha/testing',
  cli: 'yuzuha/cli',
  'musica-canvas': 'yuzuha/music',
  'syntax/readme': 'yuzuha/function-mode',
};

function slugify(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function resolvePage(activeSlug: string) {
  const normalized = LEGACY_SLUGS[activeSlug] ?? activeSlug.replace(/^syntax\//, 'yuzuha/');
  return MASSIVE_DOC_PAGES.find((item) => item.slug === normalized) ?? MASSIVE_DOC_PAGES.find((item) => item.slug === 'yuzuha/quickstart') ?? MASSIVE_DOC_PAGES[0];
}

function headingsFrom(markdown: string) {
  return markdown
    .split('\n')
    .map((line) => line.match(/^##\s+(.+)$/)?.[1])
    .filter((value): value is string => Boolean(value))
    .slice(0, 24);
}

export function DocsView({
  activeSlug,
  onSelectSlug,
  query,
  onQueryChange,
  onSearchResultsChange,
}: {
  activeSlug: string;
  onSelectSlug: (slug: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
  onSearchResultsChange: (results: typeof MASSIVE_DOC_PAGES | null) => void;
}) {
  const page = resolvePage(activeSlug);
  const activeTab = TABS.find((tab) => tab.id === page.tab) ?? TABS[0];
  const [activeHeading, setActiveHeading] = useState('');

  const tabPages = useMemo(() => MASSIVE_DOC_PAGES.filter((item) => item.tab === activeTab.id), [activeTab.id]);

  const searchResults = useMemo(() => searchDocPages(query), [query]);

  useEffect(() => {
    onSearchResultsChange(searchResults);
  }, [searchResults, onSearchResultsChange]);

  const selectResult = useCallback(
    (slug: string) => {
      onQueryChange('');
      onSelectSlug(slug);
    },
    [onQueryChange, onSelectSlug]
  );

  const headings = useMemo(() => headingsFrom(page.markdown), [page.markdown]);
  const pageIndex = tabPages.findIndex((item) => item.slug === page.slug);
  const previous = pageIndex > 0 ? tabPages[pageIndex - 1] : null;
  const next = pageIndex >= 0 && pageIndex < tabPages.length - 1 ? tabPages[pageIndex + 1] : null;

  useEffect(() => {
    setActiveHeading('');
    const update = () => {
      const offset = (document.querySelector('header')?.getBoundingClientRect().height ?? 56) + 32;
      const current = headings
        .map((heading) => document.getElementById(`${page.slug}-${slugify(heading)}`))
        .filter((node): node is HTMLElement => Boolean(node))
        .filter((node) => node.getBoundingClientRect().top < offset)
        .at(-1);
      setActiveHeading(current?.id ?? '');
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
    };
  }, [page.slug, headings]);

  return (
    <div className="min-h-screen bg-[var(--ground)] pt-[var(--header-offset)]">
      <div className="border-b border-[var(--line-soft)] bg-[var(--ground)]">
        <div className="page-container overflow-x-auto py-3">
          <div role="tablist" aria-label="Seções da documentação" className="inline-flex rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] p-0.5">
            {TABS.map((tab) => {
              const active = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectSlug(tab.defaultSlug)}
                  className={`h-11 rounded-[var(--radius-sm)] px-3 text-[13px] whitespace-nowrap transition-colors lg:h-8 ${
                    active ? 'bg-[var(--surface-3)] text-[var(--ink)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                  title={tab.description}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="page-container grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_200px]">
        <DocsSidebar
          key={activeTab.id}
          pages={tabPages}
          results={searchResults}
          tabLabels={TAB_LABELS}
          activeSlug={page.slug}
          activeCategory={page.category}
          collapsible={activeTab.id === 'functions'}
          onSelect={onSelectSlug}
          onSelectResult={selectResult}
        />

        <article className="min-w-0 max-w-[820px] pt-6 pb-16">
          <label className="sticky top-[var(--header-offset)] z-20 mb-4 block bg-[var(--ground)] py-2 lg:hidden">
            <span className="type-eyebrow mb-2 block">Página da documentação</span>
            <select
              value={page.slug}
              onChange={(event) => onSelectSlug(event.target.value)}
              className="h-11 w-full rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] outline-none"
            >
              {TABS.map((tab) => (
                <optgroup key={tab.id} label={tab.label}>
                  {MASSIVE_DOC_PAGES.filter((item) => item.tab === tab.id).map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.category} · {item.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--faint)]">
            <span>{activeTab.label}</span>
            <span aria-hidden="true">/</span>
            <span>{page.category}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--muted)]">{page.title}</span>
          </nav>

          <header className="border-b border-[var(--line)] pb-7">
            <h1 className={`type-hero text-[var(--ink)] ${page.title.startsWith('$') ? 'font-mono-code tracking-[-0.02em]' : ''}`}>{page.title}</h1>
            {page.lead && (
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
                <Inline text={page.lead} />
              </p>
            )}
            <dl className="mt-5 flex flex-wrap items-center gap-2 text-[11px]">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-line)] bg-[var(--accent-tint)] px-2.5 py-1">
                <dt className="text-[var(--muted)]">Categoria</dt>
                <dd className="font-medium text-[var(--accent)]">{page.category}</dd>
              </div>
              {page.meta && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 py-1">
                  <dt className="text-[var(--muted)]">Data</dt>
                  <dd className="font-mono-code text-[var(--ink)]">{page.meta}</dd>
                </div>
              )}
              {page.usage && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 py-1">
                  <dt className="text-[var(--muted)]">Uso</dt>
                  <dd className="font-mono-code text-[var(--ink)]">{page.usage}</dd>
                </div>
              )}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 py-1">
                <dt className="text-[var(--muted)]">Fonte</dt>
                <dd className="font-mono-code text-[var(--ink)]">{page.sourceFile}</dd>
              </div>
            </dl>
          </header>

          <Markdown markdown={page.markdown} idPrefix={page.slug} />

          <nav aria-label="Paginação da documentação" className="mt-14 grid gap-3 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
            {previous ? (
              <button type="button" onClick={() => onSelectSlug(previous.slug)} className="surface-card surface-card-hover p-4 text-left">
                <span className="text-[11px] text-[var(--faint)]">← Anterior · {previous.category}</span>
                <span className="mt-1 block text-[15px] font-medium text-[var(--ink)]">{previous.title}</span>
              </button>
            ) : <span />}
            {next && (
              <button type="button" onClick={() => onSelectSlug(next.slug)} className="surface-card surface-card-hover p-4 text-left sm:text-right">
                <span className="text-[11px] text-[var(--faint)]">{next.category} · Próximo →</span>
                <span className="mt-1 block text-[15px] font-medium text-[var(--ink)]">{next.title}</span>
              </button>
            )}
          </nav>
        </article>

        {headings.length > 0 ? (
          <aside className="docs-rail hidden py-8 xl:block">
            <div className="border-l border-[var(--line)] pl-4">
              <h2 className="type-eyebrow mb-3">Nesta página</h2>
              <ul className="space-y-2">
                {headings.map((heading) => {
                  const id = `${page.slug}-${slugify(heading)}`;
                  const active = activeHeading === id;
                  return (
                    <li key={heading}>
                      <button
                        type="button"
                        onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                        className={`text-left text-sm leading-snug transition-colors ${active ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}
                      >
                        <Inline text={heading} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        ) : (
          <div className="hidden xl:block" />
        )}
      </div>
    </div>
  );
}
