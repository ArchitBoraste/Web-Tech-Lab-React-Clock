import { useCallback, useEffect, useState } from "react";

/* useState that survives a refresh. Reads are lazy so the parse happens
   once, and writes are wrapped because storage throws in private mode
   and when the quota is full. */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw == null) return initialValue;
      return JSON.parse(raw);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable — the app still works, it just forgets */
    }
  }, [key, value]);

  const reset = useCallback(() => {
    setValue(initialValue);
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }, [key, initialValue]);

  return [value, setValue, reset];
}
