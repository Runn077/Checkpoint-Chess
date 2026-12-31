# Checkpoint Chess

A web app for practicing chess. Play against Stockfish, learn openings and find out where your games went wrong. It's free, needs no account, and Stockfish runs in your own browser.

![A game on the board, with a rating for each move and Stockfish's top moves beside it](docs/images/board.png)

## What you can do

- **Play Stockfish** at a level and in a style you choose, as White or Black.
- **Review a game.** Paste its PGN, or look up a chess.com player and pick one of their games. Each move gets a rating, and each side gets an accuracy and a rough Elo guess.
- **Learn openings.** Play through the main line, punish common mistakes, or play a full game from the opening.
- **See what people play.** Every position shows how often each move is played on Lichess.
- **Chat with an AI (optional).** It explains positions and can move the pieces. It's [off by default](#settings).

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer and [pnpm](https://pnpm.io/installation) 10. In the project's folder:

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev
```

Then open http://localhost:3000.

### Settings

They are in `apps/web/.env.local`, and the app starts without any of them. Restart it after a change.

| Setting               | What it's for                                                                                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LICHESS_TOKEN`       | Shows how often each move is played, and finds common mistakes. Get a free [Lichess token](https://lichess.org/account/oauth/token) without any permissions |
| `LLM_ENABLED`         | `true` turns on the AI chat. Anything else means off                                                                                                        |
| `GEMINI_API_KEY`      | Needed only for the AI chat. Get one at [Google AI Studio](https://aistudio.google.com/apikey)                                                              |
| `TRUSTED_PROXY_COUNT` | Only for a live site, so that each visitor gets their own limit. See [Limits per visitor](docs/code-style.md#limits-per-visitor)                            |
| `REDIS_URL`           | Only for a live site whose files don't last, such as on Heroku. Keeps the Lichess answers in Redis                                                          |

## Commands

| Command                | What it does                                                                     |
| ---------------------- | -------------------------------------------------------------------------------- |
| `pnpm dev`             | Start the app                                                                    |
| `pnpm test`            | Run the tests                                                                    |
| `pnpm check`           | Check formatting and linting                                                     |
| `pnpm fix`             | Fix formatting and safe lint problems                                            |
| `pnpm typecheck`       | Check types                                                                      |
| `pnpm build`           | Build for production                                                             |
| `pnpm save-move-stats` | Refresh the saved Lichess numbers for the openings page. Needs a `LICHESS_TOKEN` |
| `pnpm save-licenses`   | Refresh the license texts of the libraries, after adding or updating one         |

## Where things are

```
apps/web/             The app, made with Next.js
  src/app/            Pages and API routes
  src/features/       One folder per feature, such as board, engine and openings
  src/lib/            Code that connects the features
  public/             Stockfish, the openings list and license texts
packages/
  chess-core/         Chess rules and game logic
  ai/                 The AI chat's prompts and tools
  chesscom/           Looks up a player's games
  lichess/            Looks up how often moves are played
  ui/                 Shared components and colors
  shared/             Small helpers
docs/                 Guides for code style and design
```

Before changing something, read the [code style guide](docs/code-style.md), and the [design guide](docs/design.md) if the change is visible.

## License

Checkpoint Chess is under the [AGPL-3.0](LICENSE). It includes [Stockfish.js](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) 19.0.2, which is under the [GPL-3.0](apps/web/public/stockfish/Copying.txt).

Not affiliated with, or endorsed by, Chess.com.
