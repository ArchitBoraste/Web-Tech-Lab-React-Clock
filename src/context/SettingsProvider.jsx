import { useCallback, useEffect, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion.js";
import { setSmooth } from "../lib/timeStore.js";
import { canonicalZone, isValidZone } from "../lib/timezones.js";
import { DEFAULT_SETTINGS, SettingsContext } from "./settingsContext.js";

const STORAGE_KEY = "clockdash.settings.v1";

/* Every preference in one place, persisted, and merged over the defaults
   on read so a build that adds a new setting doesn't break saved state. */
export function SettingsProvider({ children }) {
  const [stored, setStored, resetStored] = useLocalStorage(STORAGE_KEY, DEFAULT_SETTINGS);
  const reducedMotion = usePrefersReducedMotion();

  const settings = useMemo(() => {
    const merged = { ...DEFAULT_SETTINGS, ...stored };
    /* Zones are normalised once, here: legacy ids fold onto their modern
       names and anything the browser no longer recognises is dropped
       rather than left to throw inside a formatter. Everything
       downstream can then compare zones by string equality. */
    merged.zones = [...new Set((merged.zones ?? []).map(canonicalZone).filter(isValidZone))];
    merged.homeZone = canonicalZone(merged.homeZone);
    if (!isValidZone(merged.homeZone)) merged.homeZone = DEFAULT_SETTINGS.homeZone;
    merged.zones = merged.zones.filter((zone) => zone !== merged.homeZone);
    return merged;
  }, [stored]);

  const update = useCallback(
    (patch) => {
      setStored((prev) => {
        const base = { ...DEFAULT_SETTINGS, ...prev };
        return { ...base, ...(typeof patch === "function" ? patch(base) : patch) };
      });
    },
    [setStored]
  );

  const toggle = useCallback((key) => update((prev) => ({ [key]: !prev[key] })), [update]);

  const addZone = useCallback(
    (rawId) => {
      const id = canonicalZone(rawId);
      update((prev) =>
        prev.zones.includes(id) || prev.homeZone === id ? {} : { zones: [...prev.zones, id] }
      );
    },
    [update]
  );

  const removeZone = useCallback(
    (id) => update((prev) => ({ zones: prev.zones.filter((z) => z !== canonicalZone(id)) })),
    [update]
  );

  /* Promoting a city to home demotes the old home into the grid, so the
     zone you were just looking at never vanishes. */
  const setHomeZone = useCallback(
    (rawId) => {
      const id = canonicalZone(rawId);
      update((prev) => {
        if (prev.homeZone === id) return {};
        const zones = prev.zones.filter((z) => z !== id);
        if (!zones.includes(prev.homeZone)) zones.unshift(prev.homeZone);
        return { homeZone: id, zones };
      });
    },
    [update]
  );

  // the OS preference wins over the in-app switch
  const smoothSweep = settings.smoothSweep && !reducedMotion;
  useEffect(() => {
    setSmooth(smoothSweep);
  }, [smoothSweep]);

  const value = useMemo(
    () => ({
      settings,
      smoothSweep,
      reducedMotion,
      update,
      toggle,
      addZone,
      removeZone,
      setHomeZone,
      reset: resetStored,
    }),
    [settings, smoothSweep, reducedMotion, update, toggle, addZone, removeZone, setHomeZone, resetStored]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
