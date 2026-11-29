import { useEffect, useRef, useState } from 'react';
import type { MassiveDocPage } from '../data/massiveDocs.generated';

const SECTION_LABELS: Record<string, string> = {
  yuzuha: 'Yuzuha',
  functions: 'Functions',
  changelog: 'Changelog',
};

const desktopMedia = () => window.matchMedia('(min-width: 1024px)');

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
      <circle cx="7" cy="7" r="4.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10.25 10.25L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function focusResult(container: HTMLElement | null, direction: 1 | -1) {
  if (!container) return;
  const items = [...container.querySelectorAll<HTMLElement>('[data-search-result]')];
  if (!items.length) return;
  const index = items.indexOf(document.activeElement as HTMLElement);
  const next = direction === 1 ? (index + 1) % items.length : index <= 0 ? items.length - 1 : index - 1;
  items[next]?.focus();
}

export function HeaderSearch({
  value,
  onChange,
  results,
  onSelectResult,
}: {
  value: string;
  onChange: (value: string) => void;
  results: MassiveDocPage[] | null;
  onSelectResult: (slug: string) => void;
}) {
  const [open, setOpen] = useState(value !== '');
  const [resultsOpen, setResultsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const expanded = open || value !== '';
  const hasQuery = value.trim() !== '';
  const showResults = expanded && hasQuery && resultsOpen;
  const visibleResults = results?.slice(0, 8) ?? [];
  const resultStatus = !hasQuery
    ? ''
    : results === null
      ? 'Buscando…'
      : results.length === 0
        ? `Nenhum resultado para “${value.trim()}”`
        : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}${results.length > visibleResults.length ? ` · ${visibleResults.length} primeiros` : ''}`;

  useEffect(() => {
    const media = desktopMedia();
    const openOnDesktop = () => {
      if (media.matches) setOpen(true);
    };
    openOnDesktop();
    media.addEventListener('change', openOnDesktop);
    return () => media.removeEventListener('change', openOnDesktop);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
        setResultsOpen(true);
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    onChange('');
    setResultsOpen(false);
    if (!desktopMedia().matches) setOpen(false);
    inputRef.current?.blur();
  };

  const select = (slug: string) => {
    setResultsOpen(false);
    if (!desktopMedia().matches) setOpen(false);
    onSelectResult(slug);
  };

  return (
    <div
      ref={containerRef}
      role="search"
      className={`flex h-11 items-center overflow-visible rounded-full border transition-[width,background-color,border-color] duration-200 ease-out lg:h-9 ${
        expanded
          ? 'absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 border-[var(--line)] bg-[var(--surface)] shadow-lg shadow-black/25 focus-within:border-[var(--accent-line)] lg:relative lg:left-auto lg:right-auto lg:top-auto lg:w-[min(18rem,calc(100vw-13rem))] lg:shadow-none'
          : 'w-11 border-transparent hover:bg-[var(--surface-2)] lg:w-9'
      }`}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (!event.currentTarget.contains(next)) {
          setResultsOpen(false);
          if (!value && !desktopMedia().matches) setOpen(false);
        }
      }}
    >
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          inputRef.current?.focus();
        }}
        aria-label={expanded ? 'Focar busca na documentação' : 'Abrir busca na documentação'}
        title="Buscar (⌘K)"
        className="grid h-11 w-11 shrink-0 place-items-center text-[var(--muted)] transition-colors hover:text-[var(--ink)] lg:h-9 lg:w-9"
      >
        <SearchIcon />
      </button>
      <input
        ref={inputRef}
        type="search"
        value={value}
        tabIndex={expanded ? 0 : -1}
        onFocus={() => setResultsOpen(true)}
        onChange={(event) => {
          onChange(event.target.value);
          setResultsOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close();
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            focusResult(containerRef.current, 1);
          }
        }}
        placeholder="Buscar funções, guias…"
        aria-label="Buscar na documentação"
        className="h-full min-w-0 flex-1 bg-transparent pr-2 text-base text-[var(--ink)] outline-none placeholder:text-[var(--faint)] lg:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
          aria-label="Limpar busca"
          className="mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      )}
      {expanded && !value && (
        <kbd className="mr-3 hidden shrink-0 rounded-[var(--radius-sm)] border border-[var(--line)] px-1.5 py-0.5 font-mono-code text-[10px] text-[var(--faint)] sm:block">
          ⌘K
        </kbd>
      )}

      <p role="status" className="sr-only">{resultStatus}</p>

      {showResults && (
        <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] shadow-xl shadow-black/30 lg:w-[24rem]">
          <p className="border-b border-[var(--line-soft)] px-3 py-2 text-[11px] text-[var(--faint)]">
            {resultStatus}
          </p>
          {visibleResults.length > 0 && (
            <ul className="max-h-[min(24rem,70vh)] overflow-y-auto py-1">
              {visibleResults.map((item) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    data-search-result
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => select(item.slug)}
                    onKeyDown={(event) => {
                      if (event.key === 'ArrowDown') {
                        event.preventDefault();
                        focusResult(containerRef.current, 1);
                      }
                      if (event.key === 'ArrowUp') {
                        event.preventDefault();
                        focusResult(containerRef.current, -1);
                      }
                      if (event.key === 'Escape') {
                        event.preventDefault();
                        inputRef.current?.focus();
                      }
                    }}
                    className="block min-h-11 w-full px-3 py-2.5 text-left transition-colors hover:bg-[var(--surface-2)] focus-visible:bg-[var(--surface-2)]"
                  >
                    <span className={`block truncate text-sm text-[var(--ink)] ${item.title.startsWith('$') ? 'font-mono-code text-[13px]' : ''}`}>
                      {item.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-[var(--faint)]">
                      {SECTION_LABELS[item.tab] ?? item.tab} · {item.category}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
