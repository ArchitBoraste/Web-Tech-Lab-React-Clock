import { createContext, useContext } from "react";
import { localTimeZone, DEFAULT_ZONES } from "../lib/timezones.js";

export const DEFAULT_SETTINGS = {
  homeZone: localTimeZone(),
  zones: DEFAULT_ZONES,
  hour12: true,
  showSeconds: true,
  smoothSweep: true,
  showDate: true,
  clockFace: "both", // both | analog | digital
  theme: "auto", // auto | night | dawn | day | dusk | mono
  layout: "grid", // grid | list
  sortBy: "offset", // offset | name | added
  muted: false,
  focusMode: false,
};

export const SettingsContext = createContext(null);

export function useSettings() {
  const value = useContext(SettingsContext);
  if (!value) throw new Error("useSettings must be used inside <SettingsProvider>");
  return value;
}
