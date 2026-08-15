/* ==================================================================
   Alarm model. An alarm is wall-clock time *in a zone*, not an instant —
   "07:30 in Tokyo" stays 07:30 in Tokyo whatever the traveller's laptop
   thinks the time is, and survives daylight saving on its own terms.
================================================================== */

import { getZonedParts, zonedWallToMs, WEEKDAYS, pad2 } from "./timeUtils.js";

export const SOUND_OPTIONS = [
  { id: "chime", label: "Chime" },
  { id: "pulse", label: "Pulse" },
  { id: "bell", label: "Bell" },
];

export const SNOOZE_MINUTES = 5;

function newId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `alarm-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createAlarm({ label, hour, minute, timeZone, days = [], sound = "chime" }) {
  return {
    id: newId(),
    label: label?.trim() || "Alarm",
    hour,
    minute,
    timeZone,
    days: [...days].sort(),
    sound,
    enabled: true,
    snoozeUntil: null,
    lastFiredKey: null,
    createdAt: Date.now(),
  };
}

/* the minute an alarm belongs to, in its own zone — the guard that stops
   one alarm firing sixty times over the minute it is due */
export function minuteKey(parts) {
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}-${pad2(parts.hour)}-${pad2(parts.minute)}`;
}

export function isDue(alarm, nowMs) {
  if (!alarm.enabled) return null;

  if (alarm.snoozeUntil) {
    return nowMs >= alarm.snoozeUntil ? { snoozeElapsed: true } : null;
  }

  const parts = getZonedParts(nowMs, alarm.timeZone);
  if (parts.hour !== alarm.hour || parts.minute !== alarm.minute) return null;
  if (alarm.days.length && !alarm.days.includes(parts.weekday)) return null;

  const key = minuteKey(parts);
  if (alarm.lastFiredKey === key) return null;
  return { key };
}

/* Next occurrence, searched a day at a time. Going through the zone on
   every probe means DST shifts and month ends need no special cases. */
export function nextRingAt(alarm, nowMs) {
  if (!alarm.enabled) return null;
  if (alarm.snoozeUntil && alarm.snoozeUntil > nowMs) return alarm.snoozeUntil;

  for (let i = 0; i <= 8; i += 1) {
    const probe = getZonedParts(nowMs + i * 86400000, alarm.timeZone);
    const instant = zonedWallToMs(probe.year, probe.month, probe.day, alarm.hour, alarm.minute, alarm.timeZone);
    if (instant <= nowMs) continue;
    const weekday = getZonedParts(instant, alarm.timeZone).weekday;
    if (alarm.days.length && !alarm.days.includes(weekday)) continue;
    return instant;
  }
  return null;
}

export function describeRepeat(days) {
  if (!days.length) return "Once";
  if (days.length === 7) return "Every day";

  const set = new Set(days);
  const weekdays = [1, 2, 3, 4, 5].every((d) => set.has(d)) && set.size === 5;
  const weekends = [0, 6].every((d) => set.has(d)) && set.size === 2;
  if (weekdays) return "Weekdays";
  if (weekends) return "Weekends";

  return [...days].sort().map((d) => WEEKDAYS[d]).join(" ");
}
