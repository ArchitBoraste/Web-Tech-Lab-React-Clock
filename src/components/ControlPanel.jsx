import { Segmented, Toggle } from "./ui/Controls.jsx";
import { Icon } from "./ui/Icon.jsx";
import { useSettings } from "../context/settingsContext.js";

const FACES = [
  { value: "both", label: "Both" },
  { value: "analog", label: "Analog" },
  { value: "digital", label: "Digital" },
];

const THEMES = [
  { value: "auto", label: "Auto" },
  { value: "night", label: "Night" },
  { value: "dawn", label: "Dawn" },
  { value: "day", label: "Day" },
  { value: "dusk", label: "Dusk" },
  { value: "mono", label: "Mono" },
];

const LAYOUTS = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
];

/* Every runtime control in one drawer. Each one writes straight to the
   settings context, which is persisted, so the dashboard comes back the
   way it was left. */
export function ControlPanel({ onClose }) {
  const { settings, update, toggle, reset, reducedMotion } = useSettings();

  return (
    <section className="panel controls" aria-label="Display controls">
      <header className="panel-head">
        <div>
          <h2 className="panel-title">
            <Icon name="sliders" size={15} /> Controls
          </h2>
          <p className="panel-sub">Saved to this browser</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close controls">
          <Icon name="close" size={14} />
        </button>
      </header>

      <div className="controls-grid">
        <div className="controls-group">
          <h3 className="group-title">Faces</h3>
          <Segmented
            label="Clock face"
            value={settings.clockFace}
            options={FACES}
            onChange={(value) => update({ clockFace: value })}
          />
          <Toggle
            label="24-hour time"
            checked={!settings.hour12}
            onChange={(on) => update({ hour12: !on })}
          />
          <Toggle
            label="Show seconds"
            checked={settings.showSeconds}
            onChange={(on) => update({ showSeconds: on })}
          />
          <Toggle
            label="Show date"
            checked={settings.showDate}
            onChange={(on) => update({ showDate: on })}
          />
        </div>

        <div className="controls-group">
          <h3 className="group-title">Motion &amp; sound</h3>
          <Toggle
            label="Smooth sweep"
            hint={reducedMotion ? "Held off by your system's reduced-motion setting" : "60fps second hand"}
            checked={settings.smoothSweep && !reducedMotion}
            disabled={reducedMotion}
            onChange={(on) => update({ smoothSweep: on })}
          />
          <Toggle label="Mute alarms" checked={settings.muted} onChange={(on) => update({ muted: on })} />
          <Toggle
            label="Focus mode"
            hint="Hide the panels, keep the clock"
            checked={settings.focusMode}
            onChange={(on) => update({ focusMode: on })}
          />
        </div>

        <div className="controls-group">
          <h3 className="group-title">Appearance</h3>
          <Segmented
            label="Theme"
            value={settings.theme}
            options={THEMES}
            onChange={(value) => update({ theme: value })}
          />
          <Segmented
            label="Card layout"
            value={settings.layout}
            options={LAYOUTS}
            onChange={(value) => update({ layout: value })}
          />
          <div className="controls-footer">
            <button type="button" className="btn btn-ghost" onClick={reset}>
              Reset everything
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => toggle("focusMode")}>
              {settings.focusMode ? "Leave focus" : "Enter focus"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
