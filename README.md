# Meridian — Real-Time World Clock Dashboard

An advanced React clock dashboard: an analog face and a digital readout of the home
zone, a board of live world clocks, zone-aware alarms, and runtime controls over how
all of it looks and behaves. Built with React 19 + Vite, no UI or date libraries.

```bash
npm install
```

```bash
npm run dev
```

`npm run build` produces the production bundle, `npm run preview` serves it, and
`npm run lint` runs ESLint.

## What it does

**Analog clock** — an SVG dial with a sweeping second hand. All three hands take
fractional values, so the hour hand creeps between numerals instead of jumping, and
the second hand drags a trail that empties every minute.

**Digital clock** — per-digit tiles that roll only when that digit changes, a colon
that blinks off the real second count, 12/24-hour switching, and an optional seconds
field. Every world-clock card carries its own compact readout.

**Time zone management** — search every IANA zone the browser knows (a curated list
of ~65 cities ranks first, and legacy ids such as `Asia/Calcutta` are folded into
their modern names), add or remove cities, promote any city to the home clock, and
sort the board by UTC offset, name, or the order you added them. Each card shows the
offset relative to home, a tomorrow/yesterday marker when the date differs, and tints
itself by the time of day in that city.

**Alarms** — an alarm belongs to a zone, not to your laptop: 07:30 in Tokyo rings at
07:30 in Tokyo. One-off or repeating on chosen weekdays, three synthesised sounds
(Web Audio, no audio files), live countdown to the next ring, snooze and dismiss,
edit and delete, mute — all persisted to `localStorage`.

**Dynamic UI controls** — clock face (both/analog/digital), 12/24-hour, seconds,
date, smooth sweep, theme (auto by time of day, or a fixed palette), card layout,
sound mute, and a focus mode that strips the page back to the clock. Preferences are
saved and restored.

## How it stays smooth

One clock drives the entire application. `src/lib/timeStore.js` is an external store
with a single `requestAnimationFrame` loop; components subscribe through
`useSyncExternalStore` at the resolution they need:

| Subscription | Used by | Renders |
| --- | --- | --- |
| `useSmoothTime()` | analog dials only | every frame |
| `useClockTime()` | digital readouts, cards, panels | once a second |

The second-resolution snapshot is the same number for a whole second, so React bails
out of those renders on every frame in between — the 60fps re-render is confined to
the dial subtree. Other measures:

- the frame loop drops to a self-correcting one-second timer when the sweep is off,
  when the OS asks for reduced motion, and whenever the tab is hidden
- `Intl.DateTimeFormat` instances are built once per zone and cached; the parts they
  produce are cached per second, so twelve cards in one zone cost one conversion
- the layout root never subscribes to the clock — the sky palette and the tab title
  are set by leaf components that render `null`
- cards, dials, readouts and alarm rows are memoised; alarm countdowns receive a
  minute-grained clock, so the list re-renders once a minute, not sixty times
- the alarm engine listens to the store directly, so alarms keep firing regardless
  of what is or isn't rendering

## Layout

```
src/
  lib/         timeStore (the shared clock), timeUtils (zone maths), timezones, alarms
  hooks/       useTime, useAlarms, useAlarmSound, useLocalStorage, usePrefersReducedMotion
  context/     SettingsProvider — persisted preferences shared across the tree
  components/  Dashboard, TopBar, ControlPanel, PrimaryClock, AnalogClock, DigitalClock,
               WorldClockBoard, WorldClockCard, ZonePicker, Alarm{Panel,Form,List,Ring}
  styles/      tokens and base, layout, clocks, panels
```

Responsive from 320px up: a single column on phones, a two-column dashboard with a
sticky hero from 1024px. Controls are real form elements with ARIA roles, the ringing
dialog takes keyboard shortcuts (`S` snooze, `Esc` dismiss), and every animation
respects `prefers-reduced-motion`.
