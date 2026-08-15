import { memo } from "react";
import { useSmoothTime } from "../hooks/useTime.js";
import { getZonedParts } from "../lib/timeUtils.js";

/* ==================================================================
   The analog face. This is the only component in the app subscribed at
   frame resolution, which keeps the 60fps re-render inside one small
   subtree — nothing above it repaints while the hand sweeps.

   All three hands take fractional values: the hour hand creeps between
   numerals, the minute hand creeps between ticks, and the second hand
   sweeps rather than steps. Turn the sweep off and the shared store
   emits once a second, so the same code produces a quartz-style tick.
================================================================== */

const CENTER = 120;
const TRAIL_RADIUS = 104;
const TRAIL_CIRCUMFERENCE = 2 * Math.PI * TRAIL_RADIUS;

function Ticks({ dense }) {
  const count = dense ? 60 : 12;
  const step = 360 / count;

  return Array.from({ length: count }, (_, i) => {
    const major = dense ? i % 5 === 0 : true;
    return (
      <line
        key={i}
        x1={CENTER}
        y1={major ? 22 : 25}
        x2={CENTER}
        y2={major ? 34 : 31}
        stroke="currentColor"
        strokeWidth={major ? 2 : 1}
        opacity={major ? 0.7 : 0.28}
        transform={`rotate(${i * step} ${CENTER} ${CENTER})`}
      />
    );
  });
}

function AnalogClockBase({ timeZone, variant = "hero", showTrail = true }) {
  const ms = useSmoothTime();
  const parts = getZonedParts(ms, timeZone);

  const seconds = parts.second + (ms % 1000) / 1000;
  const minutes = parts.minute + seconds / 60;
  const hours = (parts.hour % 12) + minutes / 60;

  const hero = variant === "hero";
  const secondFraction = seconds / 60;

  return (
    <svg
      className={`dial dial-${variant}`}
      viewBox="0 0 240 240"
      role="img"
      aria-label={`Analog clock, ${timeZone}`}
    >
      <circle cx={CENTER} cy={CENTER} r="113" className="dial-plate" />

      {/* the second hand drags a trail that empties itself every minute */}
      {showTrail && (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={TRAIL_RADIUS}
          className="dial-trail"
          strokeDasharray={TRAIL_CIRCUMFERENCE}
          strokeDashoffset={TRAIL_CIRCUMFERENCE * (1 - secondFraction)}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      )}

      <g className="dial-ticks">
        <Ticks dense={hero} />
      </g>

      {/* only the cardinals are numbered; the ticks carry the rest */}
      {hero && (
        <g className="dial-numeral" textAnchor="middle" dominantBaseline="central">
          <text x={CENTER} y="56">12</text>
          <text x="184" y={CENTER}>3</text>
          <text x={CENTER} y="184">6</text>
          <text x="56" y={CENTER}>9</text>
        </g>
      )}

      <line
        className="hand hand-hour"
        x1={CENTER} y1="132" x2={CENTER} y2="70"
        transform={`rotate(${hours * 30} ${CENTER} ${CENTER})`}
      />
      <line
        className="hand hand-minute"
        x1={CENTER} y1="138" x2={CENTER} y2="46"
        transform={`rotate(${minutes * 6} ${CENTER} ${CENTER})`}
      />
      <line
        className="hand hand-second"
        x1={CENTER} y1="144" x2={CENTER} y2="32"
        transform={`rotate(${seconds * 6} ${CENTER} ${CENTER})`}
      />

      <circle cx={CENTER} cy={CENTER} r={hero ? 4.5 : 6} className="dial-cap" />
      <circle cx={CENTER} cy={CENTER} r={hero ? 1.6 : 2.2} className="dial-pin" />
    </svg>
  );
}

export const AnalogClock = memo(AnalogClockBase);
