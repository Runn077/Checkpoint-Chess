import { usualMoves } from "@checkpoint-chess/chess-core";
import type { PlayerGame } from "@checkpoint-chess/chesscom/player-games";
import { type OpeningRole, openingRole } from "./opening-role";
import { winRate } from "./player-stats";

export type Side = PlayerGame["side"];

/** An opening with one side, because playing against it is another matter. */
export type OpeningChoice = {
  side: Side;
  name: string;
};

export type OpeningResult = OpeningChoice & {
  gameCount: number;
  /** From 0 to 1, or null if there are too few games. */
  winRate: number | null;
  /** The moves that these games most often start with, such as "e4 e6 d4". */
  usualLine: string;
};

const SEPARATOR = ":";

/**
 * How the player does in the openings they play, or in the ones they face,
 * most played first. The same opening with the other side is another entry.
 */
export function openingResults(
  games: PlayerGame[],
  role: OpeningRole,
): OpeningResult[] {
  const groups = new Map<
    string,
    { choice: OpeningChoice; games: PlayerGame[] }
  >();
  for (const game of games) {
    if (game.opening === null) continue;
    const choice = { side: game.side, name: game.opening };
    const key = openingText(choice);
    const group = groups.get(key);
    if (group) group.games.push(game);
    else groups.set(key, { choice, games: [game] });
  }
  return [...groups.values()]
    .filter(({ choice }) => openingRole(choice) === role)
    .map(({ choice, games }) => ({
      ...choice,
      gameCount: games.length,
      winRate: winRate(games),
      usualLine: usualMoves(games.map(({ pgn }) => pgn)).join(" "),
    }))
    .sort((a, b) => b.gameCount - a.gameCount || a.name.localeCompare(b.name));
}

export function gamesWithOpening(
  games: PlayerGame[],
  { side, name }: OpeningChoice,
): PlayerGame[] {
  return games.filter((game) => game.side === side && game.opening === name);
}

export function isSameOpening(
  a: OpeningChoice | null,
  b: OpeningChoice | null,
): boolean {
  return a?.side === b?.side && a?.name === b?.name;
}

/** Writes a choice as text for the address, such as "white:French Defense". */
export function openingText({ side, name }: OpeningChoice): string {
  return `${side}${SEPARATOR}${name}`;
}

/** Reads what openingText wrote. Null for anything else. */
export function parseOpeningText(text: string | null): OpeningChoice | null {
  const [side, name] = text?.split(SEPARATOR) ?? [];
  if ((side !== "white" && side !== "black") || !name) return null;
  return { side, name };
}
