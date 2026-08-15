import { memo } from "react";
import { useClockTime } from "../hooks/useTime.js";
import { formatClock, getZonedParts } from "../lib/timeUtils.js";

/* ==================================================================
   The digital readout. Subscribed at second resolution, so it renders
   once a second no matter how fast the analog dial is sweeping.

   Two variants: the hero splits the time into per-digit tiles, the card
   variant is a single tabular-numerals string — twelve cards rolling
   digits independently would be motion for its own sake.
================================================================== */

/* Each tile's inner span is keyed by its character, so React remounts it
   only when that digit actually changes and the roll animation fires on
   the digit that moved. A 5 that stays a 5 never animates. */
function DigitTile({ char, tone }) {
  return (
    <span className={`tile ${tone === "accent" ? "tile-accent" : ""}`}>
      <span className="tile-face" key={char}>{char}</span>
    </span>
  );
}

function Group({ value, tone }) {
  return (
    <span className="group">
      {String(value).split("").map((char, i) => (
        <DigitTile key={i} char={char} tone={tone} />
      ))}
    </span>
  );
}

function Separator({ lit }) {
  return (
    <span className="sep" style={{ opacity: lit ? 1 : 0.25 }} aria-hidden="true">
      <span className="sep-dot" />
      <span className="sep-dot" />
    </span>
  );
}

function DigitalClockBase({ timeZone, hour12, showSeconds, variant = "hero", blink = true }) {
  const ms = useClockTime();
  const parts = getZonedParts(ms, timeZone);
  const clock = formatClock(parts, { hour12, showSeconds });

  const label = `${clock.text}${hour12 ? ` ${clock.meridiem}` : ""}`;

  if (variant === "card") {
    return (
      <p className="readout" aria-label={label}>
        <span className="readout-time">{clock.text}</span>
        {hour12 && <span className="readout-meridiem">{clock.meridiem}</span>}
      </p>
    );
  }

  // the colon blinks off the alternating second, not a CSS timer, so it
  // stays in step with the digits it sits between
  const lit = !blink || parts.second % 2 === 0;

  return (
    <div className="digital" role="timer" aria-label={label}>
      <Group value={clock.hour} />
      <Separator lit={lit} />
      <Group value={clock.minute} />
      {showSeconds && (
        <>
          <Separator lit={lit} />
          <Group value={clock.second} tone="accent" />
        </>
      )}
      {hour12 && <span className="meridiem">{clock.meridiem}</span>}
    </div>
  );
}

export const DigitalClock = memo(DigitalClockBase);
