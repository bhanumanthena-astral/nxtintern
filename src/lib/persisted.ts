import { useSyncExternalStore } from "react";

/** Tiny localStorage-backed store for demo data; replace with backend calls later. */
export function createPersisted<T>(key: string, seed: T) {
  let state = seed;
  let loaded = false;
  const subs = new Set<() => void>();
  const load = () => {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try { const raw = localStorage.getItem(key); if (raw) state = JSON.parse(raw); } catch {}
  };
  const get = () => { load(); return state; };
  const set = (fn: (s: T) => T) => {
    state = fn(get());
    localStorage.setItem(key, JSON.stringify(state));
    subs.forEach((f) => f());
  };
  const reset = () => set(() => seed);
  const use = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, get, () => seed);
  return { get, set, use, reset };
}
