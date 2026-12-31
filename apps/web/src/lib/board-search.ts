/** Marks the player search in the navbar of the board's page. */
export const BOARD_SEARCH_ID = "board-player-search";

/** Puts the cursor in that search. A name that is filled in can be typed over. */
export function focusBoardSearch() {
  const input = document.getElementById(BOARD_SEARCH_ID);
  if (!(input instanceof HTMLInputElement)) return;
  input.focus();
  input.select();
}
