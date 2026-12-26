import { useSearchParams } from "next/navigation";
import { type DayRange, DEFAULT_DAY_RANGE, parseDayRange } from "../day-range";

const DAYS_PARAM = "days";

/**
 * The chosen range. It is in the address, as in /player/anna?days=30, so that a
 * shared link and the back button keep it.
 */
export function useDayRange() {
  const days = parseDayRange(useSearchParams().get(DAYS_PARAM));

  function setDays(newDays: DayRange) {
    const url = new URL(window.location.href);
    if (newDays === DEFAULT_DAY_RANGE) url.searchParams.delete(DAYS_PARAM);
    else url.searchParams.set(DAYS_PARAM, String(newDays));
    // Next.js: this updates useSearchParams without asking the server for the
    // page again. Replacing keeps the back button for leaving the page.
    window.history.replaceState(null, "", url);
  }

  return { days, setDays };
}
