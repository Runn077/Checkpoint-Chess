import { useEffect } from "react";
import { readRatingLimits } from "../read-rating-limits";
import { useStrengthStore } from "../strength-store";

/** Reads the rating limits from Stockfish once, when something first needs them. */
export function useRatingLimits() {
  const limits = useStrengthStore((state) => state.limits);
  const hasFailed = useStrengthStore((state) => state.hasLimitsFailed);
  const isNeeded = limits === null && !hasFailed;

  useEffect(() => {
    if (!isNeeded) return;
    const reading = new AbortController();
    void readRatingLimits(reading.signal).then((result) => {
      if (reading.signal.aborted) return;
      if (result.ok) {
        useStrengthStore.setState({ limits: result.value });
      } else {
        console.error(result.error);
        useStrengthStore.setState({ hasLimitsFailed: true });
      }
    });
    return () => reading.abort();
  }, [isNeeded]);

  return { limits, hasFailed };
}
