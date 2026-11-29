export function TestingSection({ onOpenDocs }: { onOpenDocs: (slug?: string) => void }) {
  return (
    <section id="testes" className="page-section" data-reveal>
      <div className="page-container">
        <div className="surface-card grid overflow-hidden lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-center p-6 md:p-8 lg:col-span-5">
            <h2 className="type-section text-[var(--ink)]">Teste tudo sem token real.</h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
              <code className="font-mono-code text-[var(--ink)]">createTestBot</code> roda sobre{' '}
              <code className="font-mono-code text-[var(--ink)]">MockTransport</code> e stores temporários, com relógio controlável para cooldown, TTL e tarefas agendadas.
            </p>

            <ul className="mt-5 space-y-2 border-t border-[var(--line-soft)] pt-4 text-sm text-[var(--ink)]">
              <li>Zero login ou ações reais no Fluxer durante a suíte</li>
              <li>Cobertura de autor, bot, hierarquia e falha parcial</li>
              <li>Compatível com <code className="font-mono-code text-[var(--accent)]">node:test</code> nativo</li>
            </ul>

            <button type="button" onClick={() => onOpenDocs('yuzuha/testing')} className="btn-tertiary mt-6 self-start text-sm font-medium">
              Ver guia de testes →
            </button>
          </div>

          <div className="min-w-0 border-t border-[var(--line-soft)] bg-[var(--ground)] lg:col-span-7 lg:border-t-0 lg:border-l">
            <div className="flex items-center justify-between border-b border-[var(--line-soft)] bg-[var(--surface-1)] px-4 py-2.5 font-mono-code text-xs text-[var(--muted)]">
              <span>test/eco.test.ts</span>
              <span className="text-[var(--accent)]">node --test</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono-code text-[12.5px] leading-6 text-[var(--ink)] sm:text-[13px]">
              <code>{`import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestBot } from 'yuzuha/testing';
import eco from '../commands/eco.js';

test('eco responde com o texto informado', async (t) => {
  const fixture = createTestBot({ commands: [eco] });
  t.after(() => fixture.destroy());

  assert.equal(await fixture.send('!eco Olá, Yuzuha!'), 'success');
  assert.equal(fixture.messages.at(-1)?.payload.content, 'Olá, Yuzuha!');
});`}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
