import { useEffect, useState } from 'react';

/** State yang tersimpan di localStorage, dengan validasi agar data rusak tidak merusak UI. */
export function useLocalStorage<T>(
  key: string,
  initial: T,
  isValid: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        if (isValid(parsed)) return parsed;
      }
    } catch {
      // storage diblokir / JSON rusak → pakai default
    }
    return initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // abaikan kegagalan penyimpanan
    }
  }, [key, value]);

  return [value, setValue] as const;
}
