import { useSearchParams } from "next/navigation";
import { type OpeningChoice, openingText, parseOpeningText } from "../openings";
import { replaceParam } from "../replace-param";

const OPENING_PARAM = "opening";

/** The opening whose games are listed, or null for all games. In the address. */
export function useOpeningChoice() {
  const choice = parseOpeningText(useSearchParams().get(OPENING_PARAM));

  function setChoice(newChoice: OpeningChoice | null) {
    replaceParam(OPENING_PARAM, newChoice && openingText(newChoice));
  }

  return { choice, setChoice };
}
