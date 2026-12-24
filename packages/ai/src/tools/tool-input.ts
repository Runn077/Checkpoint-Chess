import { z } from "zod";

/**
 * The input of a tool, plus the AI's closing words. With those in the same
 * request, a finished action doesn't need a second one just for a comment.
 */
export function toolInput<Shape extends z.ZodRawShape>(shape: Shape) {
  return z.object({
    ...shape,
    finalMessage: z
      .string()
      .optional()
      .describe(
        "What to say to the user once this action is done. Include it on the last action of the request, which ends your reply. Leave it out if you have more to do after this action.",
      ),
  });
}
