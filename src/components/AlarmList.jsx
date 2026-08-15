import { memo } from "react";
import { Icon } from "./ui/Icon.jsx";
import { describeZone } from "../lib/timezones.js";
import { describeRepeat, nextRingAt } from "../lib/alarms.js";
import { formatClock, humanDuration, pad2 } from "../lib/timeUtils.js";

function AlarmRow({ alarm, nowMs, hour12, onToggle, onEdit, onRemove }) {
  const clock = formatClock({ hour: alarm.hour, minute: alarm.minute, second: 0 }, { hour12, showSeconds: false });
  const next = nextRingAt(alarm, nowMs);
  const snoozed = alarm.snoozeUntil && alarm.snoozeUntil > nowMs;

  return (
    <li className={`alarm ${alarm.enabled ? "" : "is-off"}`}>
      <div className="alarm-time">
        <span className="alarm-digits">
          {hour12 ? clock.hour : pad2(alarm.hour)}:{clock.minute}
        </span>
        {hour12 && <span className="alarm-meridiem">{clock.meridiem}</span>}
      </div>

      <div className="alarm-meta">
        <p className="alarm-label">{alarm.label}</p>
        <p className="alarm-sub">
          {describeRepeat(alarm.days)} <span className="dot">·</span> {describeZone(alarm.timeZone).city}
          {snoozed && <span className="chip chip-snooze">snoozed</span>}
        </p>
      </div>

      <p className="alarm-next">
        {alarm.enabled && next ? `rings in ${humanDuration(next - nowMs)}` : "off"}
      </p>

      <div className="alarm-actions">
        <button
          type="button"
          role="switch"
          aria-checked={alarm.enabled}
          aria-label={`${alarm.enabled ? "Disable" : "Enable"} ${alarm.label}`}
          className="switch"
          onClick={() => onToggle(alarm.id)}
        >
          <span className="switch-knob" />
        </button>
        <button type="button" className="icon-btn" aria-label={`Edit ${alarm.label}`} onClick={() => onEdit(alarm)}>
          <Icon name="pencil" size={14} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-danger"
          aria-label={`Delete ${alarm.label}`}
          onClick={() => onRemove(alarm.id)}
        >
          <Icon name="trash" size={14} />
        </button>
      </div>
    </li>
  );
}

const MemoAlarmRow = memo(AlarmRow);

/* nowMs arrives rounded down to the minute, because "rings in 3h 12m"
   only changes that often. Both this list and its rows are memoised, so
   the per-second tick above stops here. */
function AlarmListBase({ alarms, nowMs, hour12, onToggle, onEdit, onRemove }) {
  if (!alarms.length) {
    return <p className="empty">No alarms yet. The first one you add shows up here with a countdown.</p>;
  }

  /* Soonest first, disabled ones at the bottom — the order you'd want at
     a glance rather than the order they were typed. */
  const sorted = [...alarms].sort((a, b) => {
    if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
    const an = nextRingAt(a, nowMs) ?? Infinity;
    const bn = nextRingAt(b, nowMs) ?? Infinity;
    return an - bn;
  });

  return (
    <ul className="alarm-list">
      {sorted.map((alarm) => (
        <MemoAlarmRow
          key={alarm.id}
          alarm={alarm}
          nowMs={nowMs}
          hour12={hour12}
          onToggle={onToggle}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}

export const AlarmList = memo(AlarmListBase);
