/* ==================================================================
   timeStore — one clock for the whole application.

   Every clock on screen could own a setInterval, but then twelve cards
   means twelve timers drifting against each other and twelve renders a
   second. Instead a single source ticks and components subscribe to it
   through useSyncExternalStore at the resolution they actually need:

     · frame resolution  → the analog dial, which sweeps
     · second resolution → digital readouts, cards, the alarm engine

   Because the second-resolution snapshot only changes when the second
   changes, React bails out of those re-renders on every other frame.
================================================================== */

const listeners = new Set();

let nowMs = Date.now();
let secondMs = Math.floor(nowMs / 1000) * 1000;

let rafId = null;
let timeoutId = null;
let smooth = true;
let visibilityBound = false;

function emit() {
  for (const listener of listeners) listener();
}

/* per-frame loop — used while the sweep is switched on */
function frameTick() {
  nowMs = Date.now();
  secondMs = Math.floor(nowMs / 1000) * 1000;
  emit();
  rafId = requestAnimationFrame(frameTick);
}

/* self-correcting one-per-second loop — used when the sweep is off, and
   whenever the tab is hidden. setInterval(…, 1000) drifts; aiming at the
   next real second boundary does not. */
function secondTick() {
  secondMs = Math.floor(Date.now() / 1000) * 1000;
  // both snapshots land on the whole second, so the hands step cleanly
  // onto the tick rather than a few milliseconds past it
  nowMs = secondMs;
  emit();
  scheduleSecond();
}

function scheduleSecond() {
  const delay = 1000 - (Date.now() % 1000) + 4;
  timeoutId = setTimeout(secondTick, delay);
}

function isHidden() {
  return typeof document !== "undefined" && document.visibilityState === "hidden";
}

function start() {
  if (rafId !== null || timeoutId !== null) return;
  if (smooth && !isHidden()) {
    rafId = requestAnimationFrame(frameTick);
  } else {
    scheduleSecond();
  }
}

function stop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
}

function restart() {
  if (!listeners.size) return;
  stop();
  start();
}

/* A hidden tab gets no animation frames anyway; dropping to the timer
   keeps the alarm engine alive without asking for frames we won't get. */
function bindVisibility() {
  if (visibilityBound || typeof document === "undefined") return;
  visibilityBound = true;
  document.addEventListener("visibilitychange", () => {
    nowMs = Date.now();
    secondMs = Math.floor(nowMs / 1000) * 1000;
    emit();
    restart();
  });
}

export function subscribe(listener) {
  bindVisibility();
  listeners.add(listener);
  if (listeners.size === 1) start();

  return () => {
    listeners.delete(listener);
    if (!listeners.size) stop();
  };
}

/* Snapshots are plain numbers on purpose: useSyncExternalStore compares
   them with Object.is, so an unchanged second costs nothing. */
export const getFrameSnapshot = () => nowMs;
export const getSecondSnapshot = () => secondMs;

export function setSmooth(next) {
  if (smooth === next) return;
  smooth = next;
  restart();
}

export function isSmooth() {
  return smooth;
}
