import { useCallback, useEffect, useState, type SetStateAction } from "react";

const storageEventName = "condofacil-storage";

export default function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(initialValue));
    const syncCustomEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ key: string; value: T }>).detail;
      if (detail.key === key) setValue(detail.value);
    };
    const syncStorageEvent = (event: StorageEvent) => {
      if (event.key === key && event.newValue) setValue(JSON.parse(event.newValue) as T);
    };
    window.addEventListener(storageEventName, syncCustomEvent);
    window.addEventListener("storage", syncStorageEvent);
    return () => {
      window.removeEventListener(storageEventName, syncCustomEvent);
      window.removeEventListener("storage", syncStorageEvent);
    };
  }, [initialValue, key]);

  const setStoredValue = useCallback(
    (action: SetStateAction<T>) => {
      setValue((current) => {
        const next = typeof action === "function" ? (action as (value: T) => T)(current) : action;
        localStorage.setItem(key, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent(storageEventName, { detail: { key, value: next } }));
        return next;
      });
    },
    [key],
  );

  return [value, setStoredValue] as const;
}
