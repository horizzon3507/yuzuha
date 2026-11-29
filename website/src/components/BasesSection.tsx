import { useState } from 'react';
import { BOT_BASES } from '../data/yuzuha';
import { CopyIcon } from './CopyIcon';

export function BasesSection() {
  const [selectedId, setSelectedId] = useState<string>(BOT_BASES[1].id);
  const [copied, setCopied] = useState(false);

  const active = BOT_BASES.find((b) => b.id === selectedId) ?? BOT_BASES[0];

  const copyCmd = () => {
    navigator.clipboard?.writeText(active.cmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return (
    <section id="bases" className="page-section" data-reveal>
      <div className="page-container">
        <div className="mb-8 max-w-2xl">
          <h2 className="type-section text-[var(--ink)]">Sete bases prontas para começar.</h2>
          <p className="mt-2 text-base leading-relaxed text-[var(--muted)]">
            Cada base sai com README, comandos estruturados e testes offline em TypeScript ou JavaScript.
          </p>
        </div>

        <div className="surface-card grid overflow-hidden lg:grid-cols-12">
          <div className="min-w-0 space-y-0.5 border-b border-[var(--line-soft)] p-3 lg:col-span-5 lg:border-b-0 lg:border-r">
            {BOT_BASES.map((base) => {
              const isSelected = base.id === active.id;
              return (
                <button
                  key={base.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(base.id);
                    setCopied(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-[var(--radius-sm)] px-3 py-3 text-left lg:py-2.5 transition-colors ${
                    isSelected
                      ? 'bg-[var(--surface-4)] text-[var(--ink)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="font-mono-code text-sm">--template {base.name}</span>
                  <span className={`ml-4 text-xs ${isSelected ? 'text-[var(--accent)]' : 'text-[var(--faint)]'}`}>
                    {base.tag}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex min-h-[320px] min-w-0 flex-col justify-between gap-8 p-6 md:p-8 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between font-mono-code text-xs text-[var(--muted)]">
                <span className="text-[var(--accent)]">{active.tag}</span>
                <span className="text-[var(--faint)]">template/{active.name}</span>
              </div>
              <h3 className="mt-4 text-xl font-medium tracking-[-0.015em] text-[var(--ink)]">
                {active.name}
              </h3>
              <p className="mt-2.5 max-w-xl text-base leading-relaxed text-[var(--muted)]">
                {active.summary}
              </p>
            </div>

            <div className="cmd-box">
              <code className="min-w-0 overflow-x-auto font-mono-code text-[13px] whitespace-nowrap text-[var(--ink)] [scrollbar-width:none]">
                <span className="mr-2 text-[var(--accent)]">$</span>
                {active.cmd}
              </code>
              <button
                type="button"
                onClick={copyCmd}
                aria-label={copied ? 'Comando copiado' : 'Copiar comando'}
                className={`grid h-11 w-11 place-items-center lg:h-7 lg:w-7 rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--surface-3)] ${copied ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}
              >
                <CopyIcon copied={copied} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
