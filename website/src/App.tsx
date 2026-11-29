import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { initEngineMotion } from './engine/motion';
import type { SignalMode } from './data/yuzuha';
import type { MassiveDocPage } from './data/massiveDocs.generated';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { BasesSection } from './components/BasesSection';
import { ModulesSection } from './components/ModulesSection';
import { ArchitectureStrip } from './components/ArchitectureStrip';
import { TestingSection } from './components/TestingSection';
import { CliSection } from './components/CliSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';

const DocsView = lazy(() => import('./components/DocsView').then((module) => ({ default: module.DocsView })));

function parseHash(): { view: 'landing' | 'docs'; slug: string } {
  const hash = window.location.hash;
  if (hash.startsWith('#docs/')) {
    return { view: 'docs', slug: hash.slice(6) || 'yuzuha/quickstart' };
  }
  if (hash === '#docs') {
    return { view: 'docs', slug: 'yuzuha/quickstart' };
  }
  return { view: 'landing', slug: 'yuzuha/quickstart' };
}

export function App() {
  const initial = parseHash();
  const [view, setView] = useState<'landing' | 'docs'>(initial.view);
  const [docSlug, setDocSlug] = useState<string>(initial.slug);
  const [mode, setMode] = useState<SignalMode>('ts');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MassiveDocPage[] | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setView(next.view);
      setDocSlug(next.slug);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (view !== 'landing') return;
    return initEngineMotion();
  }, [view]);

  const openDocs = useCallback((slug = 'yuzuha/quickstart') => {
    setDocSlug(slug);
    setView('docs');
    window.location.hash = `#docs/${slug}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goHome = useCallback(() => {
    setView('landing');
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const selectSearchResult = useCallback(
    (slug: string) => {
      setQuery('');
      openDocs(slug);
    },
    [openDocs]
  );

  const search = useCallback(
    (value: string) => {
      setQuery(value);
      if (value.trim() && view === 'landing') openDocs(docSlug);
    },
    [view, docSlug, openDocs]
  );

  const goToSection = useCallback((id: string) => {
    setView('landing');
    window.location.hash = `#${id}`;
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
  }, []);

  return (
    <div className="relative min-h-screen bg-[var(--ground)] text-[var(--ink)]">
      <Header
        view={view}
        onGoHome={goHome}
        onGoSection={goToSection}
        onGoDocs={openDocs}
        query={query}
        onQueryChange={search}
        searchResults={searchResults}
        onSelectSearchResult={selectSearchResult}
      />
      <main id="main">
        {view === 'docs' ? (
          <Suspense
            fallback={
              <div className="page-container pt-[calc(var(--header-offset)+3rem)] text-sm text-[var(--muted)]">
                Carregando documentação…
              </div>
            }
          >
            <DocsView
              activeSlug={docSlug}
              onSelectSlug={openDocs}
              query={query}
              onQueryChange={setQuery}
              onSearchResultsChange={setSearchResults}
            />
          </Suspense>
        ) : (
          <>
            <Hero mode={mode} onModeChange={setMode} />
            <BasesSection />
            <ModulesSection onOpenDocs={openDocs} />
            <ArchitectureStrip />
            <TestingSection onOpenDocs={openDocs} />
            <CliSection />
            <FaqSection />
          </>
        )}
      </main>
      <Footer onGoHome={goHome} onGoSection={goToSection} onGoDocs={openDocs} />
    </div>
  );
}
