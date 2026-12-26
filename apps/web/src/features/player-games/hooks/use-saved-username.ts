import { useSyncExternalStore } from "react";
import { readSavedUsername } from "../saved-username";

/** Nothing to follow: only this page's own search changes it. */
function subscribe() {
  return () => {};
}

/**
 * The username from the last visit. The server can't know it, so the page
 * starts without it and React fills it in in the browser.
 */
export function useSavedUsername(): string {
  return useSyncExternalStore(subscribe, readSavedUsername, () => "");
}
