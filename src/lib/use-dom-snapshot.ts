"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

/**
 * Reads data from the rendered DOM (e.g. headings, code figures) after every
 * commit and on every client-side navigation.
 *
 * - The server snapshot (and the first client render) is `empty`, so hydration
 *   always matches the server output.
 * - `read` runs inside an effect, never during render, so it always sees the
 *   DOM of the page that has just been committed — including after client
 *   navigations where this component instance is freshly mounted.
 */
export function useDomSnapshot<T>(read: () => T, empty: T): T {
  const pathname = usePathname();

  const [store] = useState(() => {
    let value = empty;
    const listeners = new Set<() => void>();
    return {
      getSnapshot: () => value,
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      refresh: () => {
        value = read();
        listeners.forEach((listener) => listener());
      },
    };
  });

  useEffect(() => {
    store.refresh();
  }, [store, pathname]);

  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => empty);
}
