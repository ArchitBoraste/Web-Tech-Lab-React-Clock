import { useState } from "react";
import { Icon } from "./ui/Icon.jsx";
import { Field } from "./ui/Controls.jsx";
import { describeZone } from "../lib/timezones.js";
import { SOUND_OPTIONS } from "../lib/alarms.js";
import { pad2, WEEKDAYS } from "../lib/timeUtils.js";

const emptyDraft = (timeZone) => ({
  label: "",
  time: "07:30",
  timeZone,
  days: [],
  sound: "chime",
});

const fromAlarm = (alarm) => ({
  label: alarm.label,
  time: `${pad2(alarm.hour)}:${pad2(alarm.minute)}`,
  timeZone: alarm.timeZone,
  days: [...alarm.days],
  sound: alarm.sound,
});

/* Create or edit an alarm. The zone belongs to the alarm, not to the
   dashboard: an alarm set for Tokyo rings at that Tokyo time wherever
   the laptop happens to be.

   The parent keys this component on the alarm being edited, so switching
   targets remounts it with fresh state — no effect syncing props into
   state, and a half-typed label can never leak into the next alarm. */
export function AlarmForm({ zoneOptions, defaultZone, editing, onSubmit, onCancel, onPreview, muted }) {
  const [draft, setDraft] = useState(() => (editing ? fromAlarm(editing) : emptyDraft(defaultZone)));

  const set = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const toggleDay = (day) =>
    setDraft((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : [...prev.days, day].sort(),
    }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const [hour, minute] = draft.time.split(":").map(Number);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return;

    onSubmit({
      label: draft.label,
      hour,
      minute,
      timeZone: draft.timeZone,
      days: draft.days,
      sound: draft.sound,
    });
    if (!editing) setDraft(emptyDraft(defaultZone));
  };

  return (
    <form className="alarm-form" onSubmit={handleSubmit}>
      <div className="alarm-form-row">
        <Field label="Time">
          <input
            type="time"
            required
            value={draft.time}
            onChange={(event) => set({ time: event.target.value })}
          />
        </Field>

        <Field label="Label">
          <input
            type="text"
            maxLength={40}
            placeholder="Stand-up call"
            value={draft.label}
            onChange={(event) => set({ label: event.target.value })}
          />
        </Field>

        <Field label="Zone">
          <select value={draft.timeZone} onChange={(event) => set({ timeZone: event.target.value })}>
            {zoneOptions.map((id) => (
              <option key={id} value={id}>
                {describeZone(id).city}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="alarm-form-row">
        <Field label="Repeat" hint={draft.days.length ? undefined : "Rings once, then switches itself off"}>
          <div className="day-picker" role="group" aria-label="Repeat days">
            {WEEKDAYS.map((name, index) => (
              <button
                key={name}
                type="button"
                className={`day ${draft.days.includes(index) ? "is-on" : ""}`}
                aria-pressed={draft.days.includes(index)}
                title={name}
                onClick={() => toggleDay(index)}
              >
                {name[0]}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Sound">
          <div className="sound-row">
            <select value={draft.sound} onChange={(event) => set({ sound: event.target.value })}>
              {SOUND_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={muted}
              title={muted ? "Sound is muted" : "Preview this sound"}
              onClick={() => onPreview(draft.sound)}
            >
              Test
            </button>
          </div>
        </Field>
      </div>

      <div className="alarm-form-actions">
        <button type="submit" className="btn btn-primary">
          <Icon name={editing ? "check" : "plus"} size={14} />
          {editing ? "Save alarm" : "Add alarm"}
        </button>
        {editing && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
