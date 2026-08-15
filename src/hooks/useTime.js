import { useSyncExternalStore } from "react";
import { subscribe, getFrameSnapshot, getSecondSnapshot } from "../lib/timeStore.js";

/* Frame resolution. Only the analog dial should reach for this — calling
   it high in the tree would re-render the whole dashboard 60x a second. */
export function useSmoothTime() {
  return useSyncExternalStore(subscribe, getFrameSnapshot, getFrameSnapshot);
}

/* Second resolution. The snapshot is identical within a second, so React
   skips the render entirely on the frames in between. */
export function useClockTime() {
  return useSyncExternalStore(subscribe, getSecondSnapshot, getSecondSnapshot);
}
