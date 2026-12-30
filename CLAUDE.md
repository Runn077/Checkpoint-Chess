# Checkpoint Chess

A web app for practicing chess with an AI. The board is on the left and the AI chat is on the right. The AI moves the pieces through tools, and can play White, Black, both or neither.

## Read first

- Before writing or changing code: `docs/code-style.md`
- Before writing or changing anything visible: `docs/design.md`

If a request conflicts with a guide, say so and ask. If a decision changes a guide, update the guide in the same change.

## Stack

Next.js (App Router), TypeScript, Tailwind, shadcn/ui, Zustand, react-chessboard, chess.js, Stockfish in a Web Worker, AI SDK with Google Gemini. Turborepo and pnpm. Biome for formatting and linting, Vitest for tests.

## Rules that matter most

1. **Ru does all the pushing.** Never push, merge or open a pull request. Leave the change ready to review, with a suggested commit message.
2. Build for new features: keep each one in its own folder in `apps/web/src/features/`, and import another feature only through its `index.ts`.
3. The board store is the only place the current game lives.
4. Never trust the AI about chess. Check every move with `packages/chess-core`.
5. Strict TypeScript, no `any`.
6. Small files, one job each.
7. Dark theme only. Use the color tokens, never raw colors.
8. Ru knows React and Express but is new to Next.js. Explain Next.js patterns briefly when they come up.

## Commands

Run these from the repo root.

| Command                | What it does                                            |
| ---------------------- | ------------------------------------------------------- |
| `pnpm install`         | Install everything                                      |
| `pnpm dev`             | Start the app at http://localhost:3000                  |
| `pnpm check`           | Check formatting and linting                            |
| `pnpm fix`             | Fix formatting and safe lint problems                   |
| `pnpm typecheck`       | Check types                                             |
| `pnpm test`            | Run the tests                                           |
| `pnpm build`           | Build for production                                    |
| `pnpm save-move-stats` | Refresh the saved Lichess numbers for the openings page |
| `pnpm save-licenses`   | Refresh the license texts of the libraries              |
