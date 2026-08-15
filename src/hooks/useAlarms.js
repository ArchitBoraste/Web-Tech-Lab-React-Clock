import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocalStorage } from "./useLocalStorage.js";
import { useAlarmSound } from "./useAlarmSound.js";
import { subscribe } from "../lib/timeStore.js";
import { createAlarm, isDue, minuteKey, SNOOZE_MINUTES } from "../lib/alarms.js";
import { getZonedParts } from "../lib/timeUtils.js";

const STORAGE_KEY = "clockdash.alarms.v1";

/* The whole alarm subsystem: storage, the once-a-second engine that
   decides what is due, the ringing queue, and the sound. */
export function useAlarms({ muted }) {
  const [alarms, setAlarms] = useLocalStorage(STORAGE_KEY, []);
  const [ringingIds, setRingingIds] = useState([]);
  const { start, stop, preview } = useAlarmSound(muted);

  // read alarms inside the tick without making the tick depend on them
  const alarmsRef = useRef(alarms);
  useEffect(() => {
    alarmsRef.current = alarms;
  }, [alarms]);

  /* The engine listens to the shared clock directly rather than to this
     hook's own renders: alarms have to keep firing whether or not
     anything on screen happened to re-render, and a hidden tab still
     gets the once-a-second timer. */
  useEffect(() => {
    let lastSecond = 0;

    const check = () => {
      const now = Date.now();
      const second = Math.floor(now / 1000);
      if (second === lastSecond) return; // the sweep ticks 60x a second
      lastSecond = second;

      const fired = [];
      const patches = new Map();

      for (const alarm of alarmsRef.current) {
        const due = isDue(alarm, now);
        if (!due) continue;

        fired.push(alarm.id);
        if (due.snoozeElapsed) {
          patches.set(alarm.id, { snoozeUntil: null });
        } else {
          patches.set(alarm.id, {
            lastFiredKey: due.key ?? minuteKey(getZonedParts(now, alarm.timeZone)),
            // a one-off alarm has done its job; repeating ones stay armed
            enabled: alarm.days.length > 0,
          });
        }
      }

      if (!fired.length) return;

      setAlarms((prev) => prev.map((a) => (patches.has(a.id) ? { ...a, ...patches.get(a.id) } : a)));
      setRingingIds((prev) => [...new Set([...prev, ...fired])]);
    };

    return subscribe(check);
  }, [setAlarms]);

  const ringing = useMemo(
    () => ringingIds.map((id) => alarms.find((a) => a.id === id)).filter(Boolean),
    [ringingIds, alarms]
  );

  // sound follows the queue: one voice at a time, whichever rang first
  const activeSound = ringing[0]?.sound ?? null;
  useEffect(() => {
    if (!activeSound || muted) {
      stop();
      return undefined;
    }
    start(activeSound);
    return stop;
  }, [activeSound, muted, start, stop]);

  const addAlarm = useCallback(
    (draft) => {
      const alarm = createAlarm(draft);
      setAlarms((prev) => [...prev, alarm]);
      return alarm;
    },
    [setAlarms]
  );

  const updateAlarm = useCallback(
    (id, patch) => {
      setAlarms((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, ...patch, days: patch.days ? [...patch.days].sort() : a.days, lastFiredKey: null }
            : a
        )
      );
    },
    [setAlarms]
  );

  const removeAlarm = useCallback(
    (id) => {
      setAlarms((prev) => prev.filter((a) => a.id !== id));
      setRingingIds((prev) => prev.filter((rid) => rid !== id));
    },
    [setAlarms]
  );

  const toggleAlarm = useCallback(
    (id) => {
      setAlarms((prev) =>
        prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled, snoozeUntil: null } : a))
      );
      setRingingIds((prev) => prev.filter((rid) => rid !== id));
    },
    [setAlarms]
  );

  const dismiss = useCallback(
    (id) => {
      setRingingIds((prev) => prev.filter((rid) => rid !== id));
      setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, snoozeUntil: null } : a)));
    },
    [setAlarms]
  );

  const snooze = useCallback(
    (id, minutes = SNOOZE_MINUTES) => {
      const until = Date.now() + minutes * 60000;
      setAlarms((prev) =>
        prev.map((a) => (a.id === id ? { ...a, enabled: true, snoozeUntil: until } : a))
      );
      setRingingIds((prev) => prev.filter((rid) => rid !== id));
    },
    [setAlarms]
  );

  return {
    alarms,
    ringing,
    addAlarm,
    updateAlarm,
    removeAlarm,
    toggleAlarm,
    dismiss,
    snooze,
    previewSound: preview,
  };
}
