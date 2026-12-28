import { tool } from "ai";
import { z } from "zod";
import { OPPONENT_PLAYS } from "../practice-state";
import { toolInput } from "./tool-input";
import { toolResultSchema } from "./tool-result";

export const startOpeningPractice = tool({
  description:
    "Set up an opening to play through from its first move, or start it over. This clears the current game and sets the side you play. The app then answers the user's moves.",
  inputSchema: toolInput({
    opening: z
      .string()
      .describe(
        "The most common English name in American spelling, such as Ruy Lopez or Sicilian Defense: Najdorf Variation",
      ),
    userSide: z
      .enum(["white", "black"])
      .describe(
        "The side the user plays. If they didn't say, the side that chooses this opening.",
      ),
    opponentPlay: z
      .enum(OPPONENT_PLAYS)
      .optional()
      .describe(
        "How your side answers. mainLine: with the opening's known moves. commonMistakes: with bad moves that real people often play, for a user who wants to practice traps or punishing mistakes. Leave it out if the user didn't say.",
      ),
  }),
  outputSchema: toolResultSchema,
});
