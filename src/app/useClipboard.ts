import { useCallback, useEffect, useRef, useState } from 'react';

/** Salin teks + status "tersalin" sesaat. `copiedKey` menandai item mana yang baru disalin. */
export function useClipboard(resetMs = 2000) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (key: string, text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopiedKey(null), resetMs);
      } catch {
        // clipboard tidak tersedia (mis. konteks non-HTTPS)
      }
    },
    [resetMs],
  );

  return { copiedKey, copy };
}
