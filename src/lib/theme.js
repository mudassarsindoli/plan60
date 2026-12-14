const NIGHT_START_HOUR = 19; // 7 PM
const NIGHT_END_HOUR = 6; // 6 AM

/** Whether it's currently "night" (dark mode should be on) by local clock time. */
export function isNightNow(date = new Date()) {
  const h = date.getHours();
  return h >= NIGHT_START_HOUR || h < NIGHT_END_HOUR;
}
