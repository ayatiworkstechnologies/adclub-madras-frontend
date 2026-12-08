/**
 * About Us sizes are taken from the 1440 artboard. `--dp` (set on the page
 * wrapper) is one design pixel at the current width, capped at 1px.
 */

/** Design px scaled with the viewport. */
export const dp = (value: number) => `calc(var(--dp) * ${value})`;

/** Design px at 1440 (fonts, padding), never below `min` px on small screens. */
export const fs = (value: number, min: number) => `max(${min}px, ${dp(value)})`;
