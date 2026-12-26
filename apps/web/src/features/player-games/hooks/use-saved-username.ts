import { useSyncExternalStore } from "react";
import { readSavedUsername } from "../saved-username";

/**
 * The name can change while another page hides the board and its search. React
 * subscribes again when they come back, so that is the time to compare.
 */
function subscribe(onChange: () => void) {
  onChange();
  return () => {};
}

/**
 * The username from the last visit. The server can't know it, so the page
 * starts without it and React fills it in in the browser.
 */
export function useSavedUsername(): string {
  return useSyncExternalStore(subscribe, readSavedUsername, () => "");
}
