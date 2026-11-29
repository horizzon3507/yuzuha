import { useState } from 'react';
import { FAQ_ITEMS } from '../data/yuzuha';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="duvidas" className="page-section" data-reveal>
      <div className="page-container grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="type-section text-[var(--ink)]">Perguntas frequentes.</h2>
        </div>

        <div className="border-y border-[var(--line)] lg:col-span-8">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="border-b border-[var(--line-soft)] last:border-b-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left"
                >
                  <span className="type-card text-[var(--ink)]">{item.q}</span>
                  <span className={`font-mono-code text-lg ${isOpen ? 'text-[var(--accent)]' : 'text-[var(--faint)]'}`} aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <p className="pb-5 pr-10 text-sm leading-relaxed text-[var(--muted)] md:text-base">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
