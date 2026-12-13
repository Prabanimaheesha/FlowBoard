import { useEffect, useState } from 'react';

/**
 * Persists React state in localStorage with safe JSON parsing and fallback handling.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
  validator?: (value: unknown) => value is T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    const resolveInitial = () =>
      typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue;

    if (typeof window === 'undefined') {
      return resolveInitial();
    }

    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) {
        return resolveInitial();
      }
      const parsed: unknown = JSON.parse(raw);
      if (validator && !validator(parsed)) {
        return resolveInitial();
      }
      return parsed as T;
    } catch {
      return resolveInitial();
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
