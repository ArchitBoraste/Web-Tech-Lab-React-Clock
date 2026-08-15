/* ==================================================================
   Time maths. Every zone conversion in the app goes through here so the
   Intl formatters are built once and the results are cached per second.
================================================================== */

export const pad2 = (n) => String(n).padStart(2, "0");

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* ---------------- formatter + parts caches ---------------- */

const formatterCache = new Map();

function partsFormatter(timeZone) {
  let fmt = formatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatterCache.set(timeZone, fmt);
  }
  return fmt;
}

/* formatToParts is not free, and a dozen cards asking for the same zone
   in the same second should only pay for it once. */
const partsCache = new Map();

export function getZonedParts(ms, timeZone) {
  const second = Math.floor(ms / 1000);
  const key = `${second}|${timeZone}`;
  const hit = partsCache.get(key);
  if (hit) return hit;

  const raw = partsFormatter(timeZone).formatToParts(new Date(ms));
  const bag = {};
  for (const part of raw) {
    if (part.type !== "literal") bag[part.type] = part.value;
  }

  const value = {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour: Number(bag.hour),
    minute: Number(bag.minute),
    second: Number(bag.second),
    // weekday derived arithmetically so it never disagrees with the date
    weekday: new Date(Date.UTC(Number(bag.year), Number(bag.month) - 1, Number(bag.day))).getUTCDay(),
  };

  // the cache only ever needs the current second across every zone
  if (partsCache.size > 400) partsCache.clear();
  partsCache.set(key, value);
  return value;
}

/* ---------------- offsets ---------------- */

export function offsetMinutes(ms, timeZone) {
  const p = getZonedParts(ms, timeZone);
  const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUTC - Math.floor(ms / 1000) * 1000) / 60000);
}

export function formatOffset(minutes) {
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  return `UTC${sign}${pad2(Math.floor(abs / 60))}:${pad2(abs % 60)}`;
}

/* "+2h30" style difference against the home zone — the number people
   actually want when they are deciding whether to call someone. */
export function formatRelativeOffset(minutes) {
  if (minutes === 0) return "same time";
  const sign = minutes < 0 ? "−" : "+";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (!h) return `${sign}${m}m`;
  return m ? `${sign}${h}h ${m}m` : `${sign}${h}h`;
}

/* ---------------- wall time → instant ---------------- */

/* Inverse of getZonedParts: given a wall-clock reading in a zone, which
   instant is it? Resolved in two passes so a DST boundary between the
   guess and the answer still lands on the right offset. */
export function zonedWallToMs(year, month, day, hour, minute, timeZone) {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const first = offsetMinutes(guess, timeZone);
  let instant = guess - first * 60000;
  const second = offsetMinutes(instant, timeZone);
  if (second !== first) instant = guess - second * 60000;
  return instant;
}

/* ---------------- day phase ---------------- */

export const PALETTES = {
  night: { label: "night", sky1: "#070B1C", sky2: "#171F45", accent: "#94A9FF" },
  dawn: { label: "dawn", sky1: "#2E1B3C", sky2: "#7A4059", accent: "#FFB48A" },
  day: { label: "daylight", sky1: "#07303F", sky2: "#125E70", accent: "#FFD79E" },
  dusk: { label: "dusk", sky1: "#2A1030", sky2: "#7C2E3C", accent: "#FF9B66" },
  mono: { label: "mono", sky1: "#0B0B0D", sky2: "#232327", accent: "#E4E4E7" },
};

export function phaseFor(hour) {
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 22) return "dusk";
  return "night";
}

export function paletteFor(hour) {
  return PALETTES[phaseFor(hour)];
}

/* ---------------- display helpers ---------------- */

export function formatClock(parts, { hour12, showSeconds }) {
  const h = hour12 ? parts.hour % 12 || 12 : parts.hour;
  const base = `${hour12 ? String(h) : pad2(h)}:${pad2(parts.minute)}`;
  return {
    hour: hour12 ? String(h) : pad2(h),
    minute: pad2(parts.minute),
    second: pad2(parts.second),
    meridiem: parts.hour < 12 ? "AM" : "PM",
    text: showSeconds ? `${base}:${pad2(parts.second)}` : base,
  };
}

const dateFormatterCache = new Map();

export function formatZonedDate(ms, timeZone, options) {
  const key = `${timeZone}|${JSON.stringify(options)}`;
  let fmt = dateFormatterCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(undefined, { timeZone, ...options });
    dateFormatterCache.set(key, fmt);
  }
  return fmt.format(new Date(ms));
}

/* day ordinal, used to say Today / Tomorrow / Yesterday relative to home */
export function dayOrdinal(parts) {
  return Date.UTC(parts.year, parts.month - 1, parts.day) / 86400000;
}

export function relativeDayLabel(zoneParts, homeParts) {
  const diff = dayOrdinal(zoneParts) - dayOrdinal(homeParts);
  if (diff === 0) return null;
  if (diff === 1) return "tomorrow";
  if (diff === -1) return "yesterday";
  return diff > 0 ? `+${diff} days` : `${diff} days`;
}

/* fraction of the day elapsed, for the progress meter */
export function dayProgress(parts, fractionOfSecond = 0) {
  return (parts.hour * 3600 + parts.minute * 60 + parts.second + fractionOfSecond) / 86400;
}

export function humanDuration(ms) {
  if (ms <= 0) return "now";
  const totalMinutes = Math.round(ms / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days) return `${days}d ${hours}h`;
  if (hours) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
