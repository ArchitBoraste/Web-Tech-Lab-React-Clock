import { useEffect } from "react";
import { Icon } from "./ui/Icon.jsx";
import { describeZone } from "../lib/timezones.js";
import { SNOOZE_MINUTES } from "../lib/alarms.js";
import { formatClock, pad2 } from "../lib/timeUtils.js";

/* What a firing alarm looks like. It sits above everything, takes focus
   for its keyboard shortcuts, and says which zone's clock went off —
   with several cities on screen that is the first question. */
export function AlarmRing({ queue, hour12, onSnooze, onDismiss }) {
  const alarm = queue[0];

  useEffect(() => {
    if (!alarm) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onDismiss(alarm.id);
      if (event.key.toLowerCase() === "s") onSnooze(alarm.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [alarm, onSnooze, onDismiss]);

  // the tab title carries the alert when the dashboard isn't the focused tab
  useEffect(() => {
    if (!alarm) return undefined;
    const original = document.title;
    document.title = `⏰ ${alarm.label}`;
    return () => {
      document.title = original;
    };
  }, [alarm]);

  if (!alarm) return null;

  const clock = formatClock({ hour: alarm.hour, minute: alarm.minute, second: 0 }, { hour12, showSeconds: false });

  return (
    <div className="ring-layer" role="alertdialog" aria-modal="true" aria-label={`Alarm: ${alarm.label}`}>
      <div className="ring-card">
        <span className="ring-icon">
          <Icon name="bell" size={22} />
        </span>

        <p className="ring-time">
          {hour12 ? clock.hour : pad2(alarm.hour)}:{clock.minute}
          {hour12 && <em>{clock.meridiem}</em>}
        </p>
        <h2 className="ring-label">{alarm.label}</h2>
        <p className="ring-zone">{describeZone(alarm.timeZone).city}</p>

        {queue.length > 1 && <p className="ring-more">+{queue.length - 1} more ringing</p>}

        <div className="ring-actions">
          <button type="button" className="btn btn-ghost" onClick={() => onSnooze(alarm.id)}>
            <Icon name="snooze" size={14} /> Snooze {SNOOZE_MINUTES}m
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onDismiss(alarm.id)}>
            <Icon name="check" size={14} /> Dismiss
          </button>
        </div>

        <p className="ring-hint">S to snooze · Esc to dismiss</p>
      </div>
    </div>
  );
}
