import { useSearchParams } from "next/navigation";
import { type DayRange, DEFAULT_DAY_RANGE, parseDayRange } from "../day-range";
import { replaceParam } from "../replace-param";

const DAYS_PARAM = "days";

/**
 * The chosen range. It is in the address, as in /player/anna?days=30, so that a
 * shared link and the back button keep it.
 */
export function useDayRange() {
  const days = parseDayRange(useSearchParams().get(DAYS_PARAM));

  function setDays(newDays: DayRange) {
    const isDefault = newDays === DEFAULT_DAY_RANGE;
    replaceParam(DAYS_PARAM, isDefault ? null : String(newDays));
  }

  return { days, setDays };
}
