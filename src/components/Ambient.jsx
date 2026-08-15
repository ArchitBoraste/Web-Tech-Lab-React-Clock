import { useEffect } from "react";
import { useClockTime } from "../hooks/useTime.js";
import { getZonedParts, paletteFor, PALETTES, formatClock, pad2 } from "../lib/timeUtils.js";

/* ==================================================================
   Two effects that used to live in the dashboard component and dragged
   the whole tree into a re-render every second. As leaves that render
   null they still tick, but nothing below them can — and because the
   palettes are module constants, the effect only fires when the sky
   genuinely changes.
================================================================== */

const VARS = ["--sky-1", "--sky-2", "--accent"];

export function SkyBackdrop({ theme, homeZone }) {
  const ms = useClockTime();
  const { hour } = getZonedParts(ms, homeZone);
  const palette = theme === "auto" ? paletteFor(hour) : PALETTES[theme] ?? paletteFor(hour);

  useEffect(() => {
    const root = document.documentElement;
    const values = [palette.sky1, palette.sky2, palette.accent];
    VARS.forEach((name, i) => root.style.setProperty(name, values[i]));
    root.dataset.phase = palette.label;
  }, [palette]);

  return null;
}

/* The tab title is a clock too — but it stands down while an alarm is
   ringing, because the alarm has more to say than the time does. */
export function DocumentTitle({ homeZone, hour12, suspended }) {
  const ms = useClockTime();
  const parts = getZonedParts(ms, homeZone);
  const minuteStamp = `${pad2(parts.hour)}:${pad2(parts.minute)}`;
  const clock = formatClock(parts, { hour12, showSeconds: false });
  const title = `${clock.text}${hour12 ? ` ${clock.meridiem}` : ""} · Meridian`;

  useEffect(() => {
    if (suspended) return;
    document.title = title;
    // minuteStamp keeps this to one write a minute rather than sixty
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minuteStamp, hour12, suspended]);

  return null;
}
