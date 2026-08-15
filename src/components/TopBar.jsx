import { Icon } from "./ui/Icon.jsx";
import { useClockTime } from "../hooks/useTime.js";
import { useSettings } from "../context/settingsContext.js";
import { describeZone } from "../lib/timezones.js";
import { formatClock, getZonedParts, phaseFor } from "../lib/timeUtils.js";

export function TopBar({ controlsOpen, onToggleControls, alarmCount }) {
  const { settings, toggle } = useSettings();
  const ms = useClockTime();
  const parts = getZonedParts(ms, settings.homeZone);
  const clock = formatClock(parts, { hour12: settings.hour12, showSeconds: false });
  const night = phaseFor(parts.hour) === "night";

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">
          <Icon name={night ? "moon" : "sun"} size={16} />
        </span>
        <span className="brand-text">
          <strong>Meridian</strong>
          <em>world clock dashboard</em>
        </span>
      </div>

      <div className="topbar-clock" aria-hidden="true">
        <span className="topbar-time">
          {clock.text}
          {settings.hour12 && <em>{clock.meridiem}</em>}
        </span>
        <span className="topbar-zone">{describeZone(settings.homeZone).city}</span>
      </div>

      <nav className="topbar-actions">
        <span className={`pill ${alarmCount ? "is-live" : ""}`} title={`${alarmCount} alarms armed`}>
          <Icon name="bell" size={13} /> {alarmCount}
        </span>
        <button
          type="button"
          className="btn btn-ghost"
          aria-pressed={settings.focusMode}
          onClick={() => toggle("focusMode")}
        >
          {settings.focusMode ? "Exit focus" : "Focus"}
        </button>
        <button
          type="button"
          className={`btn ${controlsOpen ? "btn-primary" : "btn-ghost"}`}
          aria-expanded={controlsOpen}
          onClick={onToggleControls}
        >
          <Icon name="sliders" size={14} /> Controls
        </button>
      </nav>
    </header>
  );
}
