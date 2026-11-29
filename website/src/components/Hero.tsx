import { useState } from 'react';
import { YUZUHA_META, type SignalMode } from '../data/yuzuha';
import { CopyIcon } from './CopyIcon';
import { DualSignalDemo } from './DualSignalDemo';

export function Hero({
  mode,
  onModeChange,
}: {
  mode: SignalMode;
  onModeChange: (mode: SignalMode) => void;
}) {
  const [copied, setCopied] = useState(false);

  const copyInit = () => {
    navigator.clipboard?.writeText(YUZUHA_META.initCmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <section id="top" className="page-section pt-[calc(var(--header-offset)+clamp(2.5rem,5vw,4.5rem))]">
      <div className="page-container">
        <div className="mb-10 max-w-2xl">
          <h1 data-intro className="type-hero text-[var(--ink)]">
            Yuzuha é o framework TypeScript para criar bots ambiciosos no Fluxer.
          </h1>
          <p data-intro className="mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)]">
            Comandos tipados em TypeScript e {YUZUHA_META.functionsCount} funções de script no mesmo runtime, com {YUZUHA_META.fluxer}, SQLite e testes offline.
          </p>

          <div data-intro className="mt-6 flex flex-wrap items-center gap-3">
            <a href="#editor" className="btn-primary">
              Começar agora <span aria-hidden="true">↓</span>
            </a>
            <button
              type="button"
              onClick={copyInit}
              aria-label={copied ? 'Comando copiado' : 'Copiar comando de instalação'}
              className="btn-secondary max-w-full overflow-hidden whitespace-nowrap font-mono-code text-[13px] font-normal"
            >
              <span className="text-[var(--accent)]">$</span>
              <span className="min-w-0 overflow-hidden text-ellipsis">{YUZUHA_META.initCmd}</span>
              <span className={`ml-1 ${copied ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
                <CopyIcon copied={copied} />
              </span>
            </button>
          </div>
        </div>

        <div id="editor" data-intro className="hero-stage">
          <div className="hero-landscape" aria-hidden="true" />
          <DualSignalDemo
            mode={mode}
            onModeChange={onModeChange}
            className="relative z-10 mx-auto w-full max-w-[960px]"
          />
        </div>
      </div>
    </section>
  );
}
