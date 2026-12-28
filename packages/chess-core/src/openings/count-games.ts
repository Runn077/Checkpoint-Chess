import type { OpeningGroup } from "./opening-groups";
import type { LookUpGames, RankedGroup } from "./rank-by-games";
import { withoutCheckMark } from "./without-check-mark";

/**
 * Counts how many games reached each group by its shortest way, the most played
 * first. Groups that part at the same position share a lookup. When one fails,
 * the groups not counted yet are left out.
 */
export async function countGames(
  groups: OpeningGroup[],
  lookUp: LookUpGames,
): Promise<RankedGroup[]> {
  const byPosition = new Map<string, OpeningGroup[]>();
  for (const group of groups) {
    const before = group.moves.slice(0, -1).join(" ");
    byPosition.set(before, [...(byPosition.get(before) ?? []), group]);
  }

  const counted: RankedGroup[] = [];
  for (const siblings of byPosition.values()) {
    const games = await lookUp(siblings[0]?.moves.slice(0, -1) ?? []);
    if (!games) break;
    const counts = new Map(
      games.moves.map(({ san, gameCount }) => [
        withoutCheckMark(san),
        gameCount,
      ]),
    );
    for (const group of siblings) {
      const last = withoutCheckMark(group.moves.at(-1) ?? "");
      counted.push({ ...group, gameCount: counts.get(last) ?? 0 });
    }
  }
  return counted.sort((a, b) => b.gameCount - a.gameCount);
}
