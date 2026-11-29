import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MassiveDocPage } from '../data/massiveDocs.generated';

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`h-3 w-3 shrink-0 text-[var(--faint)] transition-transform duration-150 ${open ? 'rotate-90' : ''}`}
    >
      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PageLink({ item, active, onSelect }: { item: MassiveDocPage; active: boolean; onSelect: (slug: string) => void }) {
  return (
    <li>
      <button
        type="button"
        data-slug={item.slug}
        aria-current={active ? 'page' : undefined}
        onClick={() => onSelect(item.slug)}
        className={`relative flex w-full items-baseline gap-2 rounded-r-[var(--radius-sm)] py-1.5 pl-3 pr-2 text-left transition-colors ${
          item.title.startsWith('$') ? 'font-mono-code text-[12px]' : 'text-[13px]'
        } ${active ? 'bg-[var(--accent-tint)] text-[var(--ink)]' : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'}`}
      >
        {active && <span className="absolute -left-px top-1.5 bottom-1.5 w-px bg-[var(--accent)]" aria-hidden="true" />}
        <span className="min-w-0 flex-1 truncate">{item.title}</span>
        {item.meta && <span className="shrink-0 font-mono-code text-[10px] text-[var(--faint)]">{item.meta}</span>}
      </button>
    </li>
  );
}

export const DocsSidebar = memo(function DocsSidebar({
  pages,
  results,
  tabLabels,
  activeSlug,
  activeCategory,
  collapsible,
  onSelect,
  onSelectResult,
}: {
  pages: MassiveDocPage[];
  results: MassiveDocPage[] | null;
  tabLabels: Record<string, string>;
  activeSlug: string;
  activeCategory: string;
  collapsible: boolean;
  onSelect: (slug: string) => void;
  onSelectResult: (slug: string) => void;
}) {
  const railRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const groups = useMemo(() => {
    const map = new Map<string, MassiveDocPage[]>();
    for (const item of pages) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    for (const list of map.values()) list.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
    return [...map.entries()];
  }, [pages]);

  const isCollapsible = (category: string) => collapsible && category !== 'Visão geral';
  const isExpanded = (category: string) => !isCollapsible(category) || (expanded[category] ?? category === activeCategory);
  const searching = results !== null;

  // Keeps the active page visible by scrolling the rail only, never the window.
  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail || searching) return;
    const el = rail.querySelector<HTMLElement>(`[data-slug="${CSS.escape(activeSlug)}"]`);
    if (!el) return;
    const railBox = rail.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    if (box.top < railBox.top + 16 || box.bottom > railBox.bottom - 16) {
      rail.scrollTop += box.top - railBox.top - railBox.height / 2 + box.height / 2;
    }
  }, [activeSlug, searching]);

  const staticGroups = groups.filter(([category]) => !isCollapsible(category));
  const collapsibleGroups = groups.filter(([category]) => isCollapsible(category));

  return (
    <aside ref={railRef} className="docs-rail hidden py-6 pr-3 lg:block">
      <nav aria-label="Documentação">
        {searching ? (
          <section>
            <p className="type-eyebrow mb-3 px-2">
              {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
            </p>
            {results.length ? (
              <ul className="space-y-0.5">
                {results.map((item) => (
                  <li key={item.slug}>
                    <button
                      type="button"
                      onClick={() => onSelectResult(item.slug)}
                      className="block w-full rounded-[var(--radius-sm)] px-2 py-2 text-left transition-colors hover:bg-[var(--surface-2)]"
                    >
                      <span className={`block truncate text-[var(--ink)] ${item.title.startsWith('$') ? 'font-mono-code text-[12px]' : 'text-[13px]'}`}>
                        {item.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[var(--faint)]">
                        {tabLabels[item.tab]} · {item.category}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-2 text-sm text-[var(--muted)]">Nenhum resultado.</p>
            )}
          </section>
        ) : (
          <>
            {staticGroups.map(([category, items]) => (
              <section key={category} className="mb-6">
                <div className="mb-1.5 flex items-center justify-between gap-2 px-2">
                  <h3 className="text-[13px] font-medium text-[var(--ink)]">{category}</h3>
                  <span className="count-pill">{items.length}</span>
                </div>
                <ul className="ml-2 border-l border-[var(--line)]">
                  {items.map((item) => (
                    <PageLink key={item.slug} item={item} active={item.slug === activeSlug} onSelect={onSelect} />
                  ))}
                </ul>
              </section>
            ))}

            {collapsibleGroups.length > 0 && (
              <section>
                <p className="type-eyebrow mb-2 px-2">Categorias · {collapsibleGroups.length}</p>
                {collapsibleGroups.map(([category, items]) => {
                  const open = isExpanded(category);
                  const containsActive = category === activeCategory;
                  return (
                    <div key={category} className="mb-0.5">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setExpanded((current) => ({ ...current, [category]: !open }))}
                        className={`flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-[13px] font-medium transition-colors hover:bg-[var(--surface-2)] ${
                          containsActive ? 'text-[var(--ink)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <Chevron open={open} />
                        <span className="min-w-0 flex-1 truncate">{category}</span>
                        {containsActive && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />}
                        <span className="count-pill">{items.length}</span>
                      </button>
                      {open && (
                        <ul className="mb-2 ml-[0.875rem] mt-0.5 border-l border-[var(--line)]">
                          {items.map((item) => (
                            <PageLink key={item.slug} item={item} active={item.slug === activeSlug} onSelect={onSelect} />
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </section>
            )}
          </>
        )}
      </nav>
    </aside>
  );
});
