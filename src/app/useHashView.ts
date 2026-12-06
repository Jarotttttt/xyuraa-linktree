import { useCallback, useEffect, useState } from 'react';

export const VIEWS = ['home', 'skills', 'projects', 'contact'] as const;
export type View = (typeof VIEWS)[number];

function readHash(): View {
  const raw = window.location.hash.replace(/^#\/?/, '');
  return (VIEWS as readonly string[]).includes(raw) ? (raw as View) : 'home';
}

/** Navigasi berbasis hash: tombol Back/Forward browser dan link langsung (#projects) berfungsi. */
export function useHashView() {
  const [state, setState] = useState<{ view: View; direction: 1 | -1 }>(() => ({
    view: readHash(),
    direction: 1,
  }));

  useEffect(() => {
    const onHashChange = () => {
      setState((prev) => {
        const next = readHash();
        if (next === prev.view) return prev;
        return { view: next, direction: VIEWS.indexOf(next) >= VIEWS.indexOf(prev.view) ? 1 : -1 };
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: View) => {
    if (window.location.hash !== `#${next}`) window.location.hash = next;
  }, []);

  return { view: state.view, direction: state.direction, navigate };
}
