import { useMemo, useState } from "react";
import { WorldClockCard } from "./WorldClockCard.jsx";
import { ZonePicker } from "./ZonePicker.jsx";
import { Icon } from "./ui/Icon.jsx";
import { Segmented } from "./ui/Controls.jsx";
import { useClockTime } from "../hooks/useTime.js";
import { useSettings } from "../context/settingsContext.js";
import { describeZone } from "../lib/timezones.js";
import { offsetMinutes } from "../lib/timeUtils.js";

const SORTS = [
  { value: "offset", label: "By offset" },
  { value: "name", label: "A–Z" },
  { value: "added", label: "Added" },
];

/* The world-clock section: which cities are tracked, in what order, and
   the search that adds more. */
export function WorldClockBoard() {
  const { settings, update, addZone, removeZone, setHomeZone } = useSettings();
  const { zones, homeZone, sortBy, layout, hour12 } = settings;
  const [picking, setPicking] = useState(false);

  /* Offsets only move at a DST boundary, so the sort is memoised against
     an hourly bucket rather than the live clock — re-sorting every second
     would be a per-second sort for a twice-a-year result. */
  const ms = useClockTime();
  const hourBucket = Math.floor(ms / 3600000);

  const ordered = useMemo(() => {
    const list = [...zones];
    if (sortBy === "added") return list;
    if (sortBy === "name") {
      return list.sort((a, b) => describeZone(a).city.localeCompare(describeZone(b).city));
    }
    const at = hourBucket * 3600000;
    return list.sort((a, b) => offsetMinutes(at, a) - offsetMinutes(at, b));
  }, [zones, sortBy, hourBucket]);

  const handleAdd = (id) => {
    addZone(id);
    setPicking(false);
  };

  return (
    <section className="panel board" aria-label="World clocks">
      <header className="panel-head">
        <div>
          <h2 className="panel-title">
            <Icon name="globe" size={15} /> World clocks
          </h2>
          <p className="panel-sub">
            {zones.length} tracked <span className="dot">·</span> home is {describeZone(homeZone).city}
          </p>
        </div>

        <div className="panel-tools">
          <Segmented
            value={sortBy}
            options={SORTS}
            onChange={(value) => update({ sortBy: value })}
            compact
          />
          <button type="button" className="btn btn-primary" onClick={() => setPicking((v) => !v)}>
            <Icon name={picking ? "close" : "plus"} size={14} />
            {picking ? "Close" : "Add city"}
          </button>
        </div>
      </header>

      {picking && (
        <ZonePicker
          homeZone={homeZone}
          tracked={zones}
          hour12={hour12}
          onAdd={handleAdd}
          onClose={() => setPicking(false)}
        />
      )}

      {ordered.length === 0 ? (
        <p className="empty">
          No cities yet. Use <strong>Add city</strong> to start building the board.
        </p>
      ) : (
        <div className={`grid grid-${layout}`}>
          {ordered.map((id) => (
            <WorldClockCard
              key={id}
              zoneId={id}
              isHome={false}
              onRemove={removeZone}
              onSetHome={setHomeZone}
            />
          ))}
        </div>
      )}
    </section>
  );
}
