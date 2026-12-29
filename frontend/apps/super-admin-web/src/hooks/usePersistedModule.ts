import { useEffect, useRef, useState } from "react";

export function usePersistedList<T>(moduleKey: string, fallback: T[]) {
  const [items, setItems] = useState<T[]>(fallback);
  const [loaded, setLoaded] = useState(false);
  const skipNextSync = useRef(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/api/v1/modules/${moduleKey}`);
        if (!res.ok) return;
        const data: T[] = await res.json();
        if (!cancelled && data.length > 0) {
          skipNextSync.current = true;
          setItems(data);
        }
      } finally {
        if (!cancelled) setLoaded(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [moduleKey]);

  function updateItems(next: T[] | ((prev: T[]) => T[])) {
    setItems((prev) => {
      const resolved = typeof next === "function" ? (next as (p: T[]) => T[])(prev) : next;
      if (loaded) {
        fetch(`/api/v1/modules/${moduleKey}/sync`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(resolved),
        }).catch(() => {});
      }
      return resolved;
    });
  }

  return [items, updateItems, loaded] as const;
}
