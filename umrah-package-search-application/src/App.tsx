import { useCallback, useEffect, useRef, useState } from 'react';
import type { Filters } from './types';
import { createDefaultFilters } from './utils/filters';
import { Landing } from './pages/Landing';
import { Results } from './pages/Results';

export default function App() {
  const [view, setView] = useState<'landing' | 'results'>('landing');
  const [filters, setFilters] = useState<Filters>(createDefaultFilters);
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const initializedRoutesDefault = useRef(false);

  useEffect(() => {
    if (!initializedRoutesDefault.current) {
      initializedRoutesDefault.current = true;
      setFilters((prev) => {
        const defaults = createDefaultFilters();
        const sr = prev.saudiRoutes;
        if (!sr || (!sr.jedMed && !sr.medJed && !sr.jedJed && !sr.otherLanding)) {
          return { ...prev, saudiRoutes: defaults.saudiRoutes };
        }
        return prev;
      });
    }
    return () => window.clearTimeout(timer.current);
  }, []);

  const search = useCallback(() => {
    setLoading(true);
    setView('results');
    window.scrollTo({ top: 0 });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLoading(false), 600);
  }, []);

  const back = useCallback(() => {
    setView('landing');
    window.scrollTo({ top: 0 });
  }, []);

  return view === 'landing' ? (
    <Landing filters={filters} onChange={setFilters} onSearch={search} />
  ) : (
    <Results filters={filters} onChange={setFilters} onBack={back} loading={loading} />
  );
}
