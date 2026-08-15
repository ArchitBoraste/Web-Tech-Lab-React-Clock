import { memo } from "react";
import { AnalogClock } from "./AnalogClock.jsx";
import { DigitalClock } from "./DigitalClock.jsx";
import { Icon } from "./ui/Icon.jsx";
import { useClockTime } from "../hooks/useTime.js";
import { useSettings } from "../context/settingsContext.js";
import { describeZone } from "../lib/timezones.js";
import {
  formatOffset,
  formatRelativeOffset,
  formatZonedDate,
  getZonedParts,
  offsetMinutes,
  phaseFor,
  relativeDayLabel,
} from "../lib/timeUtils.js";

const SHORT_DATE = { weekday: "short", day: "numeric", month: "short" };

/* One city. The card re-renders once a second for its date and offset
   copy; the sweeping hand inside it re-renders on its own, so the two
   cadences never fight. */
function WorldClockCardBase({ zoneId, isHome, onRemove, onSetHome }) {
  const { settings } = useSettings();
  const { homeZone, hour12, showSeconds, clockFace, layout } = settings;

  const ms = useClockTime();
  const parts = getZonedParts(ms, zoneId);
  const homeParts = getZonedParts(ms, homeZone);

  const zone = describeZone(zoneId);
  const phase = phaseFor(parts.hour);
  const isNight = phase === "night" || phase === "dusk";

  const delta = offsetMinutes(ms, zoneId) - offsetMinutes(ms, homeZone);
  const dayShift = relativeDayLabel(parts, homeParts);

  const showAnalog = clockFace !== "digital";
  const showDigital = clockFace !== "analog";

  return (
    <article className={`card phase-${phase} ${isHome ? "is-home" : ""} layout-${layout}`}>
      <div className="card-body">
        <header className="card-head">
          <div className="card-title">
            <h3>
              {zone.city}
              {isHome && <span className="chip chip-home">home</span>}
            </h3>
            <p className="card-sub">
              {zone.country || zone.id} <span className="dot">·</span> {formatOffset(offsetMinutes(ms, zoneId))}
            </p>
          </div>

          <div className="card-actions">
            <span className="phase-mark" title={phase}>
              <Icon name={isNight ? "moon" : "sun"} size={14} />
            </span>
            {!isHome && (
              <>
                <button
                  type="button"
                  className="icon-btn"
                  title={`Make ${zone.city} the home clock`}
                  aria-label={`Make ${zone.city} the home clock`}
                  onClick={() => onSetHome(zoneId)}
                >
                  <Icon name="home" size={14} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  title={`Remove ${zone.city}`}
                  aria-label={`Remove ${zone.city}`}
                  onClick={() => onRemove(zoneId)}
                >
                  <Icon name="close" size={14} />
                </button>
              </>
            )}
          </div>
        </header>

        <div className="card-main">
          {showDigital && (
            <DigitalClock timeZone={zoneId} hour12={hour12} showSeconds={showSeconds} variant="card" />
          )}
          {showAnalog && (
            <div className="card-dial">
              <AnalogClock timeZone={zoneId} variant="mini" showTrail={false} />
            </div>
          )}
        </div>

        <footer className="card-foot">
          <span>{formatZonedDate(ms, zoneId, SHORT_DATE)}</span>
          <span className="card-delta">
            {dayShift && <span className="chip chip-shift">{dayShift}</span>}
            {isHome ? "home zone" : formatRelativeOffset(delta)}
          </span>
        </footer>
      </div>
    </article>
  );
}

export const WorldClockCard = memo(WorldClockCardBase);
