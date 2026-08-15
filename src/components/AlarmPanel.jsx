import { useMemo, useState } from "react";
import { AlarmForm } from "./AlarmForm.jsx";
import { AlarmList } from "./AlarmList.jsx";
import { Icon } from "./ui/Icon.jsx";
import { useClockTime } from "../hooks/useTime.js";
import { useSettings } from "../context/settingsContext.js";

export function AlarmPanel({ alarms, addAlarm, updateAlarm, removeAlarm, toggleAlarm, previewSound }) {
  const { settings, toggle } = useSettings();
  const [editing, setEditing] = useState(null);

  const ms = useClockTime();
  // countdowns are minute-grained, so the list only needs a minute-grained clock
  const nowMinute = Math.floor(ms / 60000) * 60000;

  const zoneOptions = useMemo(
    () => [...new Set([settings.homeZone, ...settings.zones])],
    [settings.homeZone, settings.zones]
  );

  const armed = alarms.filter((alarm) => alarm.enabled).length;

  const handleSubmit = (draft) => {
    if (editing) {
      updateAlarm(editing.id, draft);
      setEditing(null);
    } else {
      addAlarm(draft);
    }
  };

  return (
    <section className="panel alarms" aria-label="Alarms">
      <header className="panel-head">
        <div>
          <h2 className="panel-title">
            <Icon name="bell" size={15} /> Alarms
          </h2>
          <p className="panel-sub">
            {armed} armed <span className="dot">·</span> {alarms.length} total
          </p>
        </div>

        <button
          type="button"
          className={`btn ${settings.muted ? "btn-warn" : "btn-ghost"}`}
          aria-pressed={settings.muted}
          onClick={() => toggle("muted")}
        >
          {settings.muted ? "Sound muted" : "Sound on"}
        </button>
      </header>

      <AlarmForm
        key={editing ? editing.id : "new"}
        zoneOptions={zoneOptions}
        defaultZone={settings.homeZone}
        editing={editing}
        muted={settings.muted}
        onSubmit={handleSubmit}
        onCancel={() => setEditing(null)}
        onPreview={previewSound}
      />

      <AlarmList
        alarms={alarms}
        nowMs={nowMinute}
        hour12={settings.hour12}
        onToggle={toggleAlarm}
        onEdit={setEditing}
        onRemove={removeAlarm}
      />
    </section>
  );
}
