import { SIGNAL_EXAMPLES, type SignalMode } from '../data/yuzuha';

const PROJECT_FILES: { id: SignalMode; name: string; folder: string }[] = [
  { id: 'ts', name: 'eco.ts', folder: 'commands' },
  { id: 'script', name: 'eco.script.ts', folder: 'commands' },
];

export function DualSignalDemo({
  mode,
  onModeChange,
  className = '',
}: {
  mode: SignalMode;
  onModeChange: (m: SignalMode) => void;
  className?: string;
}) {
  const active = SIGNAL_EXAMPLES[mode];

  return (
    <div className={`product-window flex min-h-0 flex-col overflow-hidden ${className}`}>
      <div className="relative flex h-8 shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--ground)] px-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--line-strong)]" />
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--line-strong)]" />
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--line-strong)]" />
        </div>
        <div className="absolute left-1/2 hidden -translate-x-1/2 font-mono-code text-[11px] text-[var(--muted)] sm:block">
          meu-bot / yuzuha
        </div>
        <div className="font-mono-code text-[11px] text-[var(--faint)]">TypeScript</div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-[var(--line-soft)] bg-[var(--surface)] px-3 py-1.5 sm:h-10 sm:flex-nowrap sm:py-0">
        <div className="flex min-w-0 flex-1 items-center gap-2 font-mono-code text-xs text-[var(--muted)]">
          <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-[var(--ink)]">{active.file}</span>
          <span className="hidden text-[var(--faint)] md:inline">{active.badge}</span>
        </div>
        <div role="tablist" aria-label="Modo de comando" className="flex max-w-full shrink-0 items-center gap-1 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--ground)] p-0.5">
          {(['ts', 'script'] as const).map((key) => {
            const selected = mode === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-label={SIGNAL_EXAMPLES[key].label}
                aria-selected={selected}
                onClick={() => onModeChange(key)}
                className={`min-h-11 rounded-[var(--radius-sm)] px-3 py-1 text-xs leading-none transition-colors sm:min-h-0 sm:px-2.5 ${
                  selected
                    ? 'bg-[var(--surface-4)] text-[var(--ink)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="sm:hidden">{key === 'ts' ? 'TS' : 'Script'}</span>
                <span className="hidden sm:inline">{SIGNAL_EXAMPLES[key].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid min-h-[340px] flex-1 md:grid-cols-12">
        <aside className="hidden border-r border-[var(--line-soft)] bg-[var(--surface-1)] p-3 md:col-span-3 md:block">
          <p className="type-eyebrow px-2 pb-2.5">arquivos</p>
          <ul className="space-y-1 font-mono-code text-xs">
            {PROJECT_FILES.map((file) => {
              const isSelected = file.id === mode;
              return (
                <li key={file.id}>
                  <button
                    type="button"
                    onClick={() => onModeChange(file.id)}
                    className={`flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2 py-1.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[var(--surface-3)] text-[var(--ink)]'
                        : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="truncate">{file.folder}/{file.name}</span>
                    {isSelected && <span className="ml-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
            <li className="px-2 py-1.5 text-[var(--faint)]">yuzuha.config.ts</li>
            <li className="px-2 py-1.5 text-[var(--faint)]">test/eco.test.ts</li>
          </ul>
        </aside>

        <div className="flex min-w-0 flex-col md:col-span-9">
          <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-5">
            <pre className="font-mono-code text-[12.5px] leading-6 text-[var(--ink)] sm:text-[13px]">
              <code>
                {active.code.map((line, i) => (
                  <div key={`${mode}-${i}`} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-3">
                    <span className="select-none text-right text-[var(--faint)]">{i + 1}</span>
                    <span className="whitespace-pre">{line || ' '}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>

          <div className="shrink-0 border-t border-[var(--line-soft)] bg-[var(--ground)] px-4 py-3 font-mono-code text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-[var(--accent)]">$ {active.testCmd}</span>
              <span className="text-[var(--muted)]">{active.testResult}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
