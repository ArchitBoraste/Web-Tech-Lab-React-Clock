import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./ui/Icon.jsx";
import { useClockTime } from "../hooks/useTime.js";
import { canonicalZone, searchZones } from "../lib/timezones.js";
import { formatClock, formatRelativeOffset, getZonedParts, offsetMinutes } from "../lib/timeUtils.js";

/* Search across every IANA zone the browser knows, previewing the live
   time in each result so you pick a city rather than an abbreviation. */
export function ZonePicker({ homeZone, tracked, hour12, onAdd, onClose }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const ms = useClockTime();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const results = useMemo(() => searchZones(query, 60), [query]);
  const trackedSet = useMemo(
    () => new Set([...tracked, homeZone].map(canonicalZone)),
    [tracked, homeZone]
  );

  return (
    <div className="picker">
      <div className="picker-search">
        <Icon name="search" size={15} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          placeholder="Search a city, country or zone…"
          aria-label="Search time zones"
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close zone search">
          <Icon name="close" size={14} />
        </button>
      </div>

      {results.length === 0 ? (
        <p className="picker-empty">No zone matches “{query}”.</p>
      ) : (
        <ul className="picker-list">
          {results.map((zone) => {
            const parts = getZonedParts(ms, zone.id);
            const clock = formatClock(parts, { hour12, showSeconds: false });
            const delta = offsetMinutes(ms, zone.id) - offsetMinutes(ms, homeZone);
            const already = trackedSet.has(zone.id);

            return (
              <li key={zone.id}>
                <button
                  type="button"
                  className="picker-row"
                  disabled={already}
                  aria-label={already ? `${zone.city} already added` : `Add ${zone.city}`}
                  onClick={() => onAdd(zone.id)}
                >
                  <span className="picker-city">
                    {zone.city}
                    <span className="picker-country">{zone.country || zone.id}</span>
                  </span>
                  <span className="picker-time">
                    {clock.text}
                    {hour12 && <em>{clock.meridiem}</em>}
                  </span>
                  <span className="picker-delta">
                    {already ? "added" : formatRelativeOffset(delta)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
