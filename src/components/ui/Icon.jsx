/* A handful of 24×24 line icons, inlined so the app ships no image
   requests and every glyph inherits currentColor. */

const PATHS = {
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  trash: "M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13",
  home: "M4 11l8-7 8 7M6 10v10h12V10",
  bell: "M6 9a6 6 0 1112 0c0 5 2 6 2 6H4s2-1 2-6M10 21h4",
  sun: "M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4",
  moon: "M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z",
  sliders: "M4 7h10M18 7h2M4 17h4M12 17h8M16 4v6M8 14v6",
  search: "M11 4a7 7 0 107 7 7 7 0 00-7-7zM16 16l4 4",
  check: "M5 13l4 4L19 7",
  pencil: "M4 20l4-1 11-11-3-3L5 16zM15 5l3 3",
  snooze: "M12 7v5l3 2M12 3a9 9 0 109 9 9 9 0 00-9-9z",
  globe: "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z",
};

export function Icon({ name, size = 16, strokeWidth = 1.6, className = "" }) {
  const d = PATHS[name];
  if (!d) return null;

  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {d.split("M").filter(Boolean).map((segment, i) => (
        <path key={i} d={`M${segment}`} />
      ))}
    </svg>
  );
}
