import { useState } from 'react';
import { CLI_COMMANDS, YUZUHA_META } from '../data/yuzuha';
import { CopyIcon } from './CopyIcon';

export function CliSection() {
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);

  const current = CLI_COMMANDS[selected] ?? CLI_COMMANDS[0];

  const copyCmd = () => {
    navigator.clipboard?.writeText(current.cmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return (
    <section id="cli" className="page-section" data-reveal>
      <div className="page-container">
        <div className="surface-card grid overflow-hidden lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-6 p-6 md:p-8 lg:col-span-5">
            <div>
              <h2 className="type-section text-[var(--ink)]">CLI pronta para diagnóstico e build.</h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
                Valide comandos, consulte as {YUZUHA_META.functionsCount} funções e gere projetos sem conectar o bot.
              </p>
            </div>

            <div className="space-y-3">
              <div className="cmd-box">
                <code className="min-w-0 overflow-x-auto font-mono-code text-[13px] whitespace-nowrap text-[var(--ink)] [scrollbar-width:none]">
                  <span className="mr-2 text-[var(--accent)]">$</span>
                  {current.cmd}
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
              <p className="text-sm text-[var(--muted)]">{current.desc}</p>
              <a href={YUZUHA_META.npmUrl} target="_blank" rel="noreferrer" className="btn-tertiary inline-flex pt-1 text-sm font-medium">
                Ver o pacote no npm →
              </a>
            </div>
          </div>

          <div className="min-w-0 space-y-0.5 border-t border-[var(--line-soft)] p-3 lg:col-span-7 lg:border-t-0 lg:border-l">
            {CLI_COMMANDS.map((item, idx) => {
              const active = selected === idx;
              return (
                <button
                  key={item.cmd}
                  type="button"
                  onClick={() => {
                    setSelected(idx);
                    setCopied(false);
                  }}
                  className={`grid w-full gap-1 rounded-[var(--radius-sm)] px-3 py-3 text-left lg:py-2.5 transition-colors sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4 ${
                    active
                      ? 'bg-[var(--surface-4)] text-[var(--ink)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <code className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap font-mono-code text-[13px]">{item.cmd}</code>
                  <span className={`text-xs ${active ? 'text-[var(--accent)]' : 'text-[var(--faint)]'}`}>
                    {item.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
