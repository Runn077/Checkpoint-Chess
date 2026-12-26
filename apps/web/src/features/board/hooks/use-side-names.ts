import { useGameStore } from "../store";

const COLOR_NAMES = { white: "White", black: "Black" };

/** What to call each side: the player's name, or the color without one. */
export function useSideNames() {
  const { white, black } = useGameStore((state) => state.players);
  return {
    white: white ?? COLOR_NAMES.white,
    black: black ?? COLOR_NAMES.black,
  };
}
