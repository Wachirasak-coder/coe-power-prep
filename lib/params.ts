"use client";
import { useEffect, useState } from "react";
export function useParams<T extends Record<string, string>>(defaults: T): [T, boolean] {
  const [v, setV] = useState<T>(defaults);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const o = { ...defaults } as Record<string, string>;
    for (const k of Object.keys(defaults)) { const x = sp.get(k); if (x) o[k] = x; }
    setV(o as T); setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [v, ready];
}
