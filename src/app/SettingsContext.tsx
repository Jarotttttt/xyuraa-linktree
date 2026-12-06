import { createContext, ReactNode, useContext, useEffect, useMemo } from 'react';
import { COPY, Locale } from '../i18n/copy';
import { useLocalStorage } from './useLocalStorage';

interface Settings {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  highContrast: boolean;
  toggleContrast: () => void;
  t: (typeof COPY)[Locale];
}

const SettingsContext = createContext<Settings | null>(null);

const isLocale = (v: unknown): v is Locale => v === 'id' || v === 'en';
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useLocalStorage<Locale>('xyuraa:locale', 'id', isLocale);
  const [highContrast, setHighContrast] = useLocalStorage<boolean>('xyuraa:contrast', false, isBool);

  // Tag <html lang> ikut bahasa aktif (screen reader & mesin pencari)
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<Settings>(
    () => ({
      locale,
      setLocale,
      highContrast,
      toggleContrast: () => setHighContrast((prev) => !prev),
      t: COPY[locale],
    }),
    [locale, setLocale, highContrast, setHighContrast],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Settings {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings harus dipakai di dalam <SettingsProvider>');
  return ctx;
}
