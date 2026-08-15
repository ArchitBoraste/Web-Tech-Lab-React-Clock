/* ==================================================================
   Zone catalogue. A curated list carries the city/country labels people
   search by; the browser's own IANA list fills in everything else so no
   zone is unreachable.
================================================================== */

/* Browsers still report plenty of legacy IANA links — Windows in
   particular hands back Asia/Calcutta and Europe/Kiev. They work fine as
   Intl input, but they'd miss the catalogue and show up as raw ids, so
   they are folded into their modern names on the way in. */
const CANONICAL = {
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Rangoon": "Asia/Yangon",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Asia/Istanbul": "Europe/Istanbul",
  "Europe/Kiev": "Europe/Kyiv",
  "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
  "Etc/UTC": "UTC",
  "Etc/GMT": "UTC",
  GMT: "UTC",
  "US/Eastern": "America/New_York",
  "US/Central": "America/Chicago",
  "US/Mountain": "America/Denver",
  "US/Pacific": "America/Los_Angeles",
};

export function canonicalZone(id) {
  return CANONICAL[id] ?? id;
}

/* [id, city, country, extra search terms] */
const CURATED = [
  ["Pacific/Auckland", "Auckland", "New Zealand"],
  ["Australia/Sydney", "Sydney", "Australia"],
  ["Australia/Melbourne", "Melbourne", "Australia"],
  ["Australia/Brisbane", "Brisbane", "Australia"],
  ["Australia/Adelaide", "Adelaide", "Australia"],
  ["Australia/Perth", "Perth", "Australia"],
  ["Asia/Tokyo", "Tokyo", "Japan"],
  ["Asia/Seoul", "Seoul", "South Korea"],
  ["Asia/Shanghai", "Shanghai", "China"],
  ["Asia/Hong_Kong", "Hong Kong", "China"],
  ["Asia/Taipei", "Taipei", "Taiwan"],
  ["Asia/Singapore", "Singapore", "Singapore"],
  ["Asia/Jakarta", "Jakarta", "Indonesia"],
  ["Asia/Bangkok", "Bangkok", "Thailand"],
  ["Asia/Manila", "Manila", "Philippines"],
  ["Asia/Ho_Chi_Minh", "Ho Chi Minh City", "Vietnam"],
  ["Asia/Dhaka", "Dhaka", "Bangladesh"],
  ["Asia/Kathmandu", "Kathmandu", "Nepal"],
  ["Asia/Kolkata", "Kolkata", "India", "mumbai delhi bengaluru chennai hyderabad ist"],
  ["Asia/Kuala_Lumpur", "Kuala Lumpur", "Malaysia"],
  ["Asia/Colombo", "Colombo", "Sri Lanka"],
  ["Asia/Karachi", "Karachi", "Pakistan"],
  ["Asia/Tashkent", "Tashkent", "Uzbekistan"],
  ["Asia/Dubai", "Dubai", "UAE"],
  ["Asia/Tehran", "Tehran", "Iran"],
  ["Asia/Riyadh", "Riyadh", "Saudi Arabia"],
  ["Asia/Jerusalem", "Jerusalem", "Israel"],
  ["Europe/Istanbul", "Istanbul", "Türkiye"],
  ["Europe/Moscow", "Moscow", "Russia"],
  ["Africa/Cairo", "Cairo", "Egypt"],
  ["Africa/Nairobi", "Nairobi", "Kenya"],
  ["Africa/Johannesburg", "Johannesburg", "South Africa"],
  ["Africa/Lagos", "Lagos", "Nigeria"],
  ["Europe/Athens", "Athens", "Greece"],
  ["Europe/Helsinki", "Helsinki", "Finland"],
  ["Europe/Kyiv", "Kyiv", "Ukraine"],
  ["Europe/Berlin", "Berlin", "Germany"],
  ["Europe/Paris", "Paris", "France"],
  ["Europe/Madrid", "Madrid", "Spain"],
  ["Europe/Rome", "Rome", "Italy"],
  ["Europe/Amsterdam", "Amsterdam", "Netherlands"],
  ["Europe/Zurich", "Zürich", "Switzerland"],
  ["Europe/Stockholm", "Stockholm", "Sweden"],
  ["Europe/Warsaw", "Warsaw", "Poland"],
  ["Europe/Lisbon", "Lisbon", "Portugal"],
  ["Europe/London", "London", "United Kingdom", "uk gmt bst britain"],
  ["Europe/Dublin", "Dublin", "Ireland"],
  ["Atlantic/Reykjavik", "Reykjavík", "Iceland"],
  ["America/Sao_Paulo", "São Paulo", "Brazil"],
  ["America/Argentina/Buenos_Aires", "Buenos Aires", "Argentina"],
  ["America/Santiago", "Santiago", "Chile"],
  ["America/Bogota", "Bogotá", "Colombia"],
  ["America/Lima", "Lima", "Peru"],
  ["America/Mexico_City", "Mexico City", "Mexico"],
  ["America/New_York", "New York", "United States", "nyc boston miami eastern est"],
  ["America/Toronto", "Toronto", "Canada"],
  ["America/Chicago", "Chicago", "United States"],
  ["America/Denver", "Denver", "United States"],
  ["America/Phoenix", "Phoenix", "United States"],
  ["America/Los_Angeles", "Los Angeles", "United States", "la san francisco seattle pacific pst"],
  ["America/Vancouver", "Vancouver", "Canada"],
  ["America/Anchorage", "Anchorage", "United States"],
  ["Pacific/Honolulu", "Honolulu", "United States"],
  ["Pacific/Fiji", "Suva", "Fiji"],
  ["UTC", "Coordinated Universal Time", "UTC"],
];

const curatedById = new Map(
  CURATED.map(([id, city, country, aka = ""]) => [id, { id, city, country, aka }])
);

/* "America/Argentina/Buenos_Aires" → "Buenos Aires" */
export function cityFromId(id) {
  const tail = id.split("/").pop() || id;
  return tail.replace(/_/g, " ");
}

export function regionFromId(id) {
  const head = id.split("/")[0];
  return head === id ? "" : head.replace(/_/g, " ");
}

export function describeZone(id) {
  const canonical = canonicalZone(id);
  const known = curatedById.get(canonical);
  if (known) return known;
  return { id, city: cityFromId(canonical), country: regionFromId(canonical), aka: "" };
}

let allZonesCache = null;

export function allZones() {
  if (allZonesCache) return allZonesCache;

  let ids;
  try {
    // not in every engine yet, hence the guard
    ids = Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : [];
  } catch {
    ids = [];
  }
  if (!ids.length) ids = CURATED.map(([id]) => id);

  // legacy links collapse onto their modern id so the list has no twins
  const merged = new Set([...CURATED.map(([id]) => id), ...ids.map(canonicalZone)]);
  allZonesCache = [...merged].map(describeZone);
  return allZonesCache;
}

/* Curated entries rank above the long tail so a search for "london"
   offers London before America/Argentina/… style near-matches. */
export function searchZones(query, limit = 40) {
  const zones = allZones();
  const q = query.trim().toLowerCase();

  if (!q) return zones.filter((z) => curatedById.has(z.id)).slice(0, limit);

  const scored = [];
  for (const zone of zones) {
    const city = zone.city.toLowerCase();
    const country = (zone.country || "").toLowerCase();
    const id = zone.id.toLowerCase();

    let score = -1;
    if (city.startsWith(q)) score = 0;
    else if (country.startsWith(q)) score = 1;
    else if (city.includes(q)) score = 2;
    // "mumbai", "nyc" and other names that share a zone with the label
    else if (zone.aka && zone.aka.includes(q)) score = 2.5;
    else if (id.includes(q)) score = 3;
    else if (country.includes(q)) score = 4;
    if (score < 0) continue;

    if (curatedById.has(zone.id)) score -= 0.5;
    scored.push([score, zone]);
  }

  scored.sort((a, b) => a[0] - b[0] || a[1].city.localeCompare(b[1].city));
  return scored.slice(0, limit).map(([, zone]) => zone);
}

export function localTimeZone() {
  try {
    return canonicalZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  } catch {
    return "UTC";
  }
}

export function isValidZone(id) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: id });
    return true;
  } catch {
    return false;
  }
}

export const DEFAULT_ZONES = [
  "America/New_York",
  "Europe/London",
  "Asia/Tokyo",
  "Australia/Sydney",
];
