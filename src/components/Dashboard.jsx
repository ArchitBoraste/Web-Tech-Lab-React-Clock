import { useState } from "react";
import { TopBar } from "./TopBar.jsx";
import { ControlPanel } from "./ControlPanel.jsx";
import { PrimaryClock } from "./PrimaryClock.jsx";
import { WorldClockBoard } from "./WorldClockBoard.jsx";
import { AlarmPanel } from "./AlarmPanel.jsx";
import { AlarmRing } from "./AlarmRing.jsx";
import { SkyBackdrop, DocumentTitle } from "./Ambient.jsx";
import { useAlarms } from "../hooks/useAlarms.js";
import { useSettings } from "../context/settingsContext.js";

/* The composition root. Note what it does *not* do: subscribe to the
   clock. Every live number on the page is owned by the smallest
   component that can render it, so this layout renders when settings
   change and at no other time. */
export function Dashboard() {
  const { settings } = useSettings();
  const [controlsOpen, setControlsOpen] = useState(false);

  const {
    alarms,
    ringing,
    addAlarm,
    updateAlarm,
    removeAlarm,
    toggleAlarm,
    dismiss,
    snooze,
    previewSound,
  } = useAlarms({ muted: settings.muted });

  const armed = alarms.filter((alarm) => alarm.enabled).length;

  return (
    <div className={`stage ${settings.focusMode ? "is-focus" : ""}`}>
      <SkyBackdrop theme={settings.theme} homeZone={settings.homeZone} />
      <DocumentTitle homeZone={settings.homeZone} hour12={settings.hour12} suspended={ringing.length > 0} />

      <div className="shell">
        <TopBar
          controlsOpen={controlsOpen}
          onToggleControls={() => setControlsOpen((open) => !open)}
          alarmCount={armed}
        />

        {controlsOpen && <ControlPanel onClose={() => setControlsOpen(false)} />}

        <main className="dash">
          <PrimaryClock />

          {!settings.focusMode && (
            <>
              <WorldClockBoard />
              <AlarmPanel
                alarms={alarms}
                addAlarm={addAlarm}
                updateAlarm={updateAlarm}
                removeAlarm={removeAlarm}
                toggleAlarm={toggleAlarm}
                previewSound={previewSound}
              />
            </>
          )}
        </main>

        <footer className="foot">
          <span>Meridian · React world-clock dashboard</span>
          <span>{settings.focusMode ? "focus mode" : `${settings.zones.length + 1} live clocks`}</span>
        </footer>
      </div>

      <AlarmRing queue={ringing} hour12={settings.hour12} onSnooze={snooze} onDismiss={dismiss} />
    </div>
  );
}
