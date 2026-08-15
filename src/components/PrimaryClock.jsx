import { useMemo } from "react";
import { AnalogClock } from "./AnalogClock.jsx";
import { DigitalClock } from "./DigitalClock.jsx";
import { useClockTime } from "../hooks/useTime.js";
import { useSettings } from "../context/settingsContext.js";
import { describeZone } from "../lib/timezones.js";
import {
  dayOrdinal,
  dayProgress,
  formatOffset,
  formatZonedDate,
  getZonedParts,
  offsetMinutes,
  phaseFor,
} from "../lib/timeUtils.js";

const DATE_FORMAT = { weekday: "long", day: "numeric", month: "long", year: "numeric" };

/* The hero panel: the home zone, read every way at once. */
export function PrimaryClock() {
  const { settings } = useSettings();
  const { homeZone, hour12, showSeconds, showDate, clockFace } = settings;

  const ms = useClockTime();
  const parts = getZonedParts(ms, homeZone);
  const zone = describeZone(homeZone);
  const phase = phaseFor(parts.hour);
  const progress = dayProgress(parts);

  // the date string only changes at midnight — no need to re-format it
  // sixty times a minute
  const ordinal = dayOrdinal(parts);
  const dateLabel = useMemo(
    () => formatZonedDate(ms, homeZone, DATE_FORMAT),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ordinal, homeZone]
  );

  // cheap: offsetMinutes reads the parts cache the line above just filled
  const offset = formatOffset(offsetMinutes(ms, homeZone));

  const showAnalog = clockFace !== "digital";
  const showDigital = clockFace !== "analog";

  return (
    <section className="plate hero" aria-label="Primary clock">
      <header className="hero-head">
        <p className="eyebrow">
          {phase} <span className="dot">·</span> {zone.city}
        </p>
        <p className="eyebrow eyebrow-right">{offset}</p>
      </header>

      {showAnalog && <AnalogClock timeZone={homeZone} variant="hero" />}

      {showAnalog && showDigital && <div className="rule" />}

      {showDigital && (
        <DigitalClock timeZone={homeZone} hour12={hour12} showSeconds={showSeconds} variant="hero" />
      )}

      {showDate && <p className="date">{dateLabel}</p>}

      <div className="meter">
        <div className="meter-track">
          <div className="meter-fill" style={{ width: `${progress * 100}%` }} />
          <div className="meter-dot" style={{ left: `${progress * 100}%` }} />
        </div>
        <div className="meter-labels">
          <span>day elapsed</span>
          <span>{(progress * 100).toFixed(2)}%</span>
        </div>
      </div>
    </section>
  );
}
