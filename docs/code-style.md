# Code style guide

How we write and organize code. The main goal is that **a new feature can be added without rewriting existing ones**. For how things look, see [design.md](design.md).

## Structure

```
apps/web/src/
  app/              Routes only: page.tsx, layout.tsx, api/*/route.ts
  features/         One folder per feature: accuracy, best-move, board, chat, common-mistakes, elo-estimate, engine, evaluation, game-graph, history, import-game, move-stats, opening-catalog, opening-lesson, opening-tree, openings, player-games, rating-summary, ratings, top-moves, welcome
  lib/              Code that connects features, such as the AI tool handlers
packages/
  chess-core/       Chess rules and game logic. No React, no network
  ai/               Prompts, AI tool definitions, model calls
  chesscom/         Looks up a chess.com player's games
  lichess/          Looks up how often moves are played. Holds the Lichess token
  ui/               Shared shadcn/ui components and globals.css
  shared/           Small types and helpers used everywhere
```

A feature folder looks like this. Create only the parts it needs.

```
features/board/
  components/       board-panel.tsx, side-picker.tsx
  hooks/            use-legal-moves.ts
  store.ts          Zustand store
  tool-handlers.ts  What the AI can do in this feature
  index.ts          What other code may import
```

### What can import what

| Code in                                                | May import from                            |
| ------------------------------------------------------ | ------------------------------------------ |
| `app/`                                                 | `features`, `lib`, packages                |
| `lib/`                                                 | `features`, packages                       |
| `features/`                                            | packages, and another feature's `index.ts` |
| `packages/ai`, `packages/chesscom`, `packages/lichess` | `chess-core`, `shared`                     |
| `packages/chess-core`, `packages/ui`                   | `shared`                                   |
| `packages/shared`                                      | Nothing of ours                            |

- Import another feature only through its `index.ts`, never from a file inside it.
- Two features must not import each other. Move the shared part into a package.
- Move code into a package when a second place needs it, not before.

### Adding a feature

1. Create `features/<name>/`.
2. Put chess rules or calculations in `chess-core`, with tests.
3. If the AI should control it, add a tool (see [AI tools](#ai-tools)).
4. Export what other code needs from `index.ts`.
5. Place it on the board's screen in `lib/board-screen.tsx`, in one of the side panel's tabs in `lib/game-tabs.tsx`, or in a page in `app/`.

If a feature needs edits in many existing files, stop and rethink where the shared code belongs.

## Files and names

- One job per file, usually under 200 lines. Split a file when you need "and" to describe what it does.
- Keep a component, hook or function beside the code that uses it.

| Thing                   | Style                            | Example                   |
| ----------------------- | -------------------------------- | ------------------------- |
| Files and folders       | kebab-case                       | `side-picker.tsx`         |
| Components and types    | PascalCase                       | `SidePicker`, `GameState` |
| Functions and variables | camelCase                        | `applyMove`               |
| Hooks                   | starts with `use`                | `useLegalMoves`           |
| True/false values       | starts with `is`, `has` or `can` | `isEngineReady`           |
| Fixed settings          | UPPER_SNAKE_CASE                 | `MAX_ARROWS`              |

Use full words, apart from common chess terms such as `fen`, `pgn` and `san`.

Use named exports. Use a default export only where Next.js requires one, such as `page.tsx` and `layout.tsx`.

## No magic values

A magic value is a number or string whose meaning you can't tell from reading it.

- Give it a name that says what it means, with the unit if it has one: `PIECE_MOVE_MS = 200`, not a bare `200`.
- Write each value once. If one value depends on another, derive it instead of typing the result.
- Keep a constant in the file that uses it. Move it to the feature's `constants.ts` when a second file needs it.
- Leave a value alone when it's already clear, such as `index + 1`, `length === 0` or `gap-2`. A name like `ONE = 1` adds nothing.

## Styling

- Style with Tailwind classes in the component. Use the tokens and spacing in [design.md](design.md).
- When a group of classes repeats, make a component for it. When a component has several looks, use variants.
- Use inline `style` only for values worked out while the app runs, or for a library that accepts nothing else. Keep a library's style objects in their own file, such as `features/board/board-theme.ts`.
- `globals.css` holds tokens and base styles only, never styles for one component.
- A component fills the space its parent gives it. The parent decides the position and outer spacing.

## Formatting

Biome formats and lints every file, so we never format by hand: 2 spaces, semicolons, double quotes. Fix a lint warning instead of turning the rule off. If you have to turn one off, do it for that one line and say why.

## TypeScript

- `strict` and `noUncheckedIndexedAccess` are on.
- No `any`. If a type isn't known yet, use `unknown` and check it.
- Avoid `as` and `!`, which switch off type checks.
- Check data from outside with a Zod schema: AI output, API requests and responses, saved data, environment variables. Get the type from the schema with `z.infer`.
- Use a union for a fixed set of options: `type AiSide = "white" | "black" | "both" | "none"`.

## React and Next.js

- One component, one purpose. Move logic into a hook or a plain function when it makes the component hard to read.
- Work out values while rendering. Don't copy props or store data into `useState`.
- Use `useEffect` only to connect to something outside React, such as the engine worker.

### If you're coming from React and Express

| In React + Express                  | Here                                                                                                            |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| React Router routes                 | Folders in `app/`, each with a `page.tsx`                                                                       |
| `app.post("/api/chat", ...)`        | `export async function POST(request: Request)` in `app/api/chat/route.ts`                                       |
| Express middleware                  | Shared functions called in the route. `proxy.ts` runs before requests, so use it only for redirects and similar |
| Every component runs in the browser | Components run on the server unless the file, or one that imports it, starts with `"use client"`                |
| `req.params.id`                     | `const { id } = await params`, because `params` is a promise                                                    |

- Add `"use client"` as low in the tree as you can. The board, chat and engine need it. Pages and layouts usually don't.
- The board is in `app/layout.tsx`, not in a page, so the game's screen and the chat survive a visit to another page. `lib/keep-mounted.tsx` hides it there.
- Change pages with `Link` or `router.push`. A plain `<a>` reloads the app and loses the game.
- Keep routes thin: check the input, call a package, return the result.
- The browser imports `@checkpoint-chess/lichess/move-stats` and `@checkpoint-chess/chesscom/player-games` for shared types and schemas, never the main `@checkpoint-chess/lichess` or `@checkpoint-chess/chesscom`, which are for routes.
- Lichess answers are saved on the server for all visitors, in `lib/find-saved-move-stats.ts`. Look them up through it, never straight from a route, because all visitors share one Lichess token.
- Next.js keeps those answers in files. A host such as Heroku deletes the files every day, so `lib/redis-store.ts` keeps them in Redis as well when `REDIS_URL` is set. The app must work without Redis, so a Redis problem is logged and never shown to the visitor. Redis removes an answer after 30 days, and a small one also needs the policy `volatile-lru`, which makes room by removing the answers nobody has opened for longest.
- Chess.com answers are saved only in the visitor's own browser, through the `Cache-Control` header. `lib/chesscom-lifetime.ts` says for how long: an hour for what can still change, a week for a finished month. Problems are never saved.
- The numbers behind the openings page come with the app, in `apps/web/public/move-stats/positions.json`. `lookUpGames` uses them first and looks up only what is missing. `pnpm save-move-stats` makes the file again from Lichess, one slow request at a time, in about two minutes. Run it after updating the openings list, or a few times a year. Never edit the file by hand.
- Secrets stay on the server. Anything named `NEXT_PUBLIC_*` is visible to everyone.

## Shared state

- Zustand holds data that several components or features need. `useState` holds everything else, such as whether a menu is open.
- Each feature owns its store. Other features read or change it through what `index.ts` exports.
- **The board store is the only place the current game lives.** The chat, engine and openings features read it from there and never keep their own copy. A lesson on the openings pages isn't the current game. It keeps its own moves and shows them on `MoveBoard`, so it never touches the open game.
- Read only what you need, so components don't re-render for unrelated changes: `useGameStore((state) => state.fen)`.
- Store actions call `chess-core` for the rules. The store itself contains no chess logic.

## Errors

Return a result when a failure is expected, such as an illegal move or a busy AI service. Throw only for bugs.

```ts
export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export function positionAfter(fen: string, move: string): Result<string> {
  const chess = new Chess(fen);
  try {
    chess.move(move);
  } catch {
    // chess.js throws on an illegal move, but for us it's an expected case.
    return { ok: false, error: `${move} is not legal in this position.` };
  }
  return { ok: true, value: chess.fen() };
}
```

Never leave a `catch` empty. Show people a plain message and a way to try again, and log the technical details.

## Turning the LLM on and off

LLM requests can cost money, so every feature that uses the LLM sits behind one switch: `IS_LLM_ENABLED` in `packages/ai/src/llm-switch.ts`. It is on only when the environment variable `LLM_ENABLED` is `true`. A missing setting means off, so a live site can't turn it on by accident.

- On your computer, set it in `apps/web/.env.local`.
- On a live site, set it in the host's settings. The page is made during the build, so a change needs a new build.

| Uses the LLM                                                 | When the switch is off                                             |
| ------------------------------------------------------------ | ------------------------------------------------------------------ |
| The chat, with the AI tools that change the board            | `app/api/chat/route.ts` refuses requests, and the Chat tab is gone |
| "Explain why" in opening practice, which asks in the chat    | Gone with the chat                                                 |
| Starting opening practice, which only the chat can do so far | Practice is out of reach, although the practice itself uses no LLM |

- `lib/board-screen.tsx` picks the side panel: `side-panel.tsx` with the chat, or `game-panel.tsx` without it. Both show the tabs in `game-tabs.tsx`.
- Everything else, including the AI's moves, comes from Stockfish or stored data and works either way.
- Only server code can read the switch, because the browser can't see `LLM_ENABLED`. `board-screen.tsx` is a server component, so it can.
- A new feature that uses the LLM checks the same switch, on the server as well as on the page, and is added to this table.

## Limits per visitor

Anyone can call our routes directly, so a route that asks another service limits each visitor. Otherwise one person could use up Lichess or chess.com for everyone.

- **Requests per minute.** `apps/web/src/lib/visitor-limit/limits.ts` holds the numbers. A new route calls `visitorOf(request)`, then a limit made with `createVisitorLimit`, and answers with `problemResponse("too-many-requests")` when that says no. Saved Lichess answers don't count.
- **Places in the queue.** Lichess and chess.com get one request at a time. `createFairQueue` in `packages/shared` lets visitors take turns, and refuses a lookup at once when too many are waiting.
- **Who is who.** `TRUSTED_PROXY_COUNT` says how many proxies of ours are in front of the app, because the address in a request can be made up. Without it, all visitors share one limit, which is right on your own computer but too strict on a live site.

| Hosting                   | `TRUSTED_PROXY_COUNT` | Also needed                                                        |
| ------------------------- | --------------------- | ------------------------------------------------------------------ |
| Caddy in front of the app | `1`                   | Only Caddy can reach the app's port                                |
| Cloudflare, then Caddy    | `2`                   | The same, and Cloudflare's addresses as `trusted_proxies` in Caddy |
| Heroku                    | `1`                   | Nothing. Only its router can reach the app                         |
| Vercel                    | `1`                   | A limit in Vercel's firewall, because Vercel runs several copies   |

The limits are in the server's memory. A restart empties them, and several copies of the server each count for themselves. For more than one copy, write a `RequestLog` that uses a shared store such as Redis. People behind one address, such as a school, share a limit. Someone with many addresses gets one for each, which only a service such as Cloudflare can stop.

## Hosting on Heroku

Heroku installs everything, runs `pnpm build`, removes the `devDependencies` and starts the app with the command in `Procfile`. So a library that the running app needs belongs in `dependencies`. The command has two settings:

- `--max-old-space-size=256` limits Node's main memory to 256 MB, half of what a Basic dyno has, as Heroku recommends.
- `--keepAliveTimeout 95000` keeps quiet connections open for 95 seconds. Heroku's router reuses them for up to 90, and a request can fail if the app closes one first.

Heroku takes the newest Node.js that `engines` in the root `package.json` allows. Try the app on a new major version before allowing it there.

## AI tools

A tool is one thing the AI can do, such as play a move. Its **definition** says what it's called and what input it takes. Its **handler** does the work. New abilities are added as new tools, without changing the chat code.

**1. Define it** in its own file in `packages/ai/src/tools/`, then add it to `tools` in that folder's `index.ts`.

```ts
export const playMove = tool({
  description: "Play one move on the board for the side to move.",
  inputSchema: toolInput({
    move: z.string().describe("The move in standard notation, such as Nf3"),
  }),
  outputSchema: toolResultSchema,
});
```

**2. Handle it** in the feature it belongs to.

```ts
export const boardToolHandlers = {
  playMove: ({ move }) => {
    const result = useGameStore.getState().playMove(move);
    return result.ok
      ? { ok: true, value: `Played ${result.value.label}` }
      : result;
  },
} satisfies Partial<ToolHandlers>;
```

**3. Connect it** in `apps/web/src/lib/tool-handlers.ts`. TypeScript reports an error if a tool has no handler.

```ts
export const toolHandlers: ToolHandlers = {
  ...boardToolHandlers,
  ...engineToolHandlers,
  ...openingToolHandlers,
};
```

Rules:

- **Never trust the AI about chess.** Every move goes through `chess-core`, and every evaluation comes from Stockfish.
- Handlers return a `Result<string>`. The chat shows the value, such as "Played 3. Bc4". The error text goes back to the AI, so write it to help the AI correct itself.
- When the AI can't correct a problem, such as Stockfish not starting, return `{ ok: false, failure }` instead. The chat shows that text to the person with a "Try again" button.
- Handlers may be async. The chat runs them one at a time, in order. Pass `abortSignal` to slow work so that Stop ends it.
- The AI never chooses its own moves. Stockfish does, either through `playEngineMove` or by itself for the side set in "AI plays" (`features/engine/hooks/use-auto-play.ts`). During opening practice, the opening's known moves come first, or common mistakes if the person chose those. Automatic moves cost no AI request and wait while a chat reply is running.
- When the user does something outside the chat that the AI should know about, such as moving a piece, add it to their next message as data in `packages/ai/src/chat-data.ts`.
- Opening moves come from the Lichess list in `apps/web/public/openings/`, never from the AI. The AI only explains them.
- `toolInput` adds the AI's closing words to a tool, so a finished action doesn't need a second request. Leave it out when the AI must see the result before it can comment, as in `playEngineMove`.
- The AI gets the current board with every request, so it doesn't need a tool to look at it.
- Handlers use the same store actions as the buttons, so undo works the same for both.
- Prompts live in `packages/ai/src/prompts/`, not inside components or routes.

## Comments

- Explain why, not what. If the code needs a "what" comment, rename or simplify it first.
- Add a short note where a Next.js pattern would surprise someone used to React and Express:

```ts
// Next.js: this file runs in the browser because the board needs clicks and drags.
"use client";
```

- No commented-out code. A `TODO` says what is missing and why it can wait.

## Tests

We use Vitest, and test files sit beside the code: `apply-move.test.ts`.

| Test                                                              | Check by hand        |
| ----------------------------------------------------------------- | -------------------- |
| Everything in `chess-core`                                        | How screens look     |
| AI tool definitions and handlers                                  | Layout and animation |
| Engine code, such as reading Stockfish output and choosing a move | Wording              |

- Name a test after the behavior: `"rejects a move that leaves the king in check"`.
- Tests never call the real AI service or Lichess.
- When you fix a bug in tested code, first add a test that fails because of it.

## Dependencies

Before adding a package, check that we don't already have something that does the job, that it's still maintained, and that its license suits us. The app is AGPL-3.0, so a license that forbids sharing or selling the code rules a package out. Stockfish is GPL-3.0, which fits, but visitors must be able to find its license and source code. The README links to both.

Most libraries ask that their license text comes along with the app. After adding or updating one, run `pnpm save-licenses`, which writes the texts to `apps/web/public/licenses/libraries.txt`. Never edit that file by hand.

## Git

- **Ru does all the committing and pushing.** Claude doesn't commit, push, merge or open pull requests. It leaves the change ready to review, with a short summary and a suggested commit message.
- Keep each change to one feature or fix, and don't mix in unrelated cleanup.
- Write commit messages as [Conventional Commits](https://www.conventionalcommits.org): `type: summary`, or `type(scope): summary` when the change sits in one feature or package. Start the summary with a lowercase verb and leave off the final period.

| Type       | Use for                                    | Example                               |
| ---------- | ------------------------------------------ | ------------------------------------- |
| `feat`     | A new feature                              | `feat(board): add side picker`        |
| `fix`      | A bug fix                                  | `fix(board): undo castling correctly` |
| `refactor` | A code change that doesn't change behavior | `refactor(chat): split message list`  |
| `test`     | Tests only                                 | `test(chess-core): cover en passant`  |
| `docs`     | Documentation only                         | `docs: explain the engine worker`     |
| `chore`    | Setup, tooling and dependencies            | `chore: update Next.js`               |

## Before a change is ready

- [ ] Formatting, linting, type checks and tests pass
- [ ] New chess, AI tool or engine code has tests
- [ ] No feature imports from inside another feature
- [ ] No magic values, repeated class groups or stray inline styles
- [ ] The checklist in [design.md](design.md#before-you-finish-a-screen) passes, if it changes the interface
