# Design guide

How the app looks and behaves. Follow this for every screen and component. If a design needs something that isn't here, add it here first, then use it.

## Principles

1. **The board comes first.** Nothing else on the screen should compete with it.
2. **Calm and minimal.** Warm dark gray surfaces, plenty of space, and very little animation.
3. **Green means "act here" or "look here".** Use olive for the main button, the selected option, focus and the last move, and dark green for the selected row in a list. Don't use them as decoration. Blue is only for the arrow on the board.
4. **Reuse before you create.** Use an existing component or token. Add a new one only when nothing fits.

## Theme

The app is dark only. There is no light mode and no theme switch.

Colors are CSS variables in one file, `globals.css`. Components use the variable's name (`bg-card`, `text-muted-foreground`) and never a raw value (`#211f1e`, `bg-zinc-900`, `text-blue-400`).

### Interface colors

| Token                          | Value                  | Use                                                   |
| ------------------------------ | ---------------------- | ----------------------------------------------------- |
| `background`                   | `#171615`              | Page                                                  |
| `card`, `popover`              | `#211f1e`              | Panels, menus, dialogs, tooltips                      |
| `navbar`                       | `#654d3e`              | The navbar, in brown                                  |
| `navbar-muted-foreground`      | `#cccccc`              | Secondary text and outlines in the navbar             |
| `secondary`, `muted`, `accent` | `#2c2a28`              | Secondary buttons, your chat bubbles, hover           |
| `selected`                     | `#354024`              | The selected row in a list, an icon button that is on |
| `border`                       | `#393633`              | Dividers and panel edges                              |
| `input`                        | `#8c8378`              | Outline of text fields                                |
| `foreground`                   | `#f2f2f2`              | Main text, labels and numbers, in near white          |
| `heading`                      | `#ffe7bd`              | The app's name and section headings only, in cream    |
| `muted-foreground`             | `#b3b3b3`              | Secondary text, in neutral gray                       |
| `primary`, `ring`              | `#889063`              | The olive accent, focus rings                         |
| `primary-foreground`           | `background`           | Text on olive. White is too hard to read there        |
| `destructive`                  | `oklch(0.7 0.17 22)`   | Errors, irreversible actions                          |
| `success`                      | `oklch(0.76 0.14 155)` | Correct move, finished line                           |
| `warning`                      | `oklch(0.82 0.13 85)`  | Inaccuracy, caution                                   |

In shadcn/ui, `accent` is the subtle hover background. **Our olive accent is `primary`.**

`card-foreground`, `popover-foreground`, `secondary-foreground`, `accent-foreground` and `selected-foreground` all use the `foreground` value. `destructive-foreground` uses `primary-foreground`.

### Board colors

The squares are light brown. The last move is olive, in a lighter shade on light squares. The arrow is blue, so that it stands out from both.

| Token                   | Value                        | Use                                             |
| ----------------------- | ---------------------------- | ----------------------------------------------- |
| `board-light`           | `#ead7b7`                    | Light squares                                   |
| `board-dark`            | `#b08a63`                    | Dark squares                                    |
| `board-light-last-move` | `#b4b785`                    | A light square of the last move                 |
| `board-dark-last-move`  | `#889063`                    | A dark square of the last move                  |
| `board-selected`        | `#7f9040`                    | The selected piece's square                     |
| `board-legal`           | `background` at 35%          | Dot on an empty legal square, ring on a capture |
| `board-check`           | `destructive` at 65%         | The king's square when in check                 |
| `board-arrow`           | `oklch(0.72 0.14 250 / 85%)` | A move to point out, such as the best one       |
| `board-arrow-alt`       | `foreground` at 60%          | Alternative moves                               |

Board coordinates use `background` on every square.

Show at most three arrows at once.

### Rating colors

Only for [move ratings](#move-ratings), in the order people know from chess sites. Teal is kept free for a later Brilliant rating.

| Token               | Value                  | Color       |
| ------------------- | ---------------------- | ----------- |
| `rating-textbook`   | `oklch(0.68 0.09 65)`  | Brown       |
| `rating-best`       | `oklch(0.68 0.17 148)` | Green       |
| `rating-good`       | `oklch(0.85 0.14 140)` | Light green |
| `rating-inaccuracy` | `oklch(0.88 0.15 98)`  | Yellow      |
| `rating-mistake`    | `oklch(0.75 0.16 55)`  | Orange      |
| `rating-blunder`    | `destructive`          | Red         |

### Setup in `globals.css`

```css
@import "tailwindcss";

:root {
  color-scheme: dark;
  --radius: 0.5rem;
  --background: #171615;
  --primary: #889063;
  --board-dark-last-move: #889063;
  /* ...the rest of the tokens above */
}

@theme inline {
  --color-background: var(--background);
  --color-primary: var(--primary);
  --color-board-dark-last-move: var(--board-dark-last-move);
  /* ...one line per token */
}
```

shadcn/ui normally puts light values in `:root` and dark values in `.dark`. We put our dark values in `:root`. Also keep `class="dark"` on `<html>`, because some shadcn/ui components have styles that apply only under it.

## Type

- **Geist Sans** for the interface and **Geist Mono** for moves and clocks. Load both with `next/font`.
- Weights: 400 for text, 500 for labels and buttons, 600 for headings. Nothing heavier.

| Class       | Size | Use                                                            |
| ----------- | ---- | -------------------------------------------------------------- |
| `text-xs`   | 12px | Board coordinates, timestamps, the [source line](#source-line) |
| `text-sm`   | 14px | Buttons, labels, move list                                     |
| `text-base` | 16px | Chat messages and text fields                                  |
| `text-xl`   | 20px | Panel and dialog titles                                        |
| `text-2xl`  | 24px | Page titles, main numbers                                      |

## Space and shape

- Use Tailwind's spacing scale: 4, 8, 12, 16, 24, 32 and 48px. No custom values such as `p-[13px]`.
- Use 8px between related items, 16px inside panels, and 24px between sections.
- Corners are 8px, or smaller where shadcn/ui derives them from `--radius`. The board itself has 4px corners.
- Separate surfaces with a border or a lighter background. Only menus and dialogs have a shadow.

## Layout

**Every width:** a slim navbar at the top has the app's short name, Checkpoint, on the left, which leads to the board, a link to the [openings](#openings-page) beside it, and the [player search](#player-search) on the right. At the right end, the GitHub logo opens the public repository in a new tab. It is as tall as the search field and 8px, with a border below. The rest of the page is under it.

The rest of this section is about the board's page. The [player page](#player-page) is a single column, at most 672px wide, that scrolls as a whole. The [openings page](#openings-page) and the [page of an opening](#opening-page) scroll too, and are at most 896px wide. The [lessons](#main-line-lesson) are laid out like the board's page.

**1024px and wider:** the board is on the left and the side panel is on the right.

- The board is centered in the space left of the side panel and grows as large as the height and width allow. It always stays square.
- The [side panel](#side-panel) is 400px wide, or 480px from 1536px up, and as tall as the space below the navbar. Only the messages scroll, so the text field stays visible.
- Board controls sit directly below the board: which side the AI plays, undo, redo, play next move, pause, show best move, import game, options.

**Below 1024px:** the board is on top at full width, or up to 60% of the height below the navbar if that is smaller, the controls are under it, and the side panel fills the rest.

New features go in the right-hand panel or in the controls under the board. The board doesn't move or shrink to make room for them, except for the [evaluation bar](#evaluation-bar).

## Components

Use shadcn/ui components. Change their look through tokens or variants, not with one-off classes where they're used.

- **Buttons.** `default` (olive) for the one main action in a view, `secondary` for other actions, `ghost` for icon buttons, which are `selected` while they are switched on, and `destructive` for actions that can't be undone.
- **Icons.** Lucide only, apart from the GitHub logo in the navbar, which Lucide doesn't have, 16px in buttons and 20px alone. Every icon-only button has a tooltip and an `aria-label`.
- **Options.** A gear button that opens a popover with settings and rare actions: side picker, Stockfish strength, style, flip board, new game, and the [source line](#source-line) at the end. Each feature provides its own options, and `board-screen.tsx` lists them inside `OptionsMenu`.
- **Menus of values.** `Select`, the browser's own menu, for a choice from more values than a segmented control fits.
- **Side picker.** One segmented control labeled "AI plays", with White, Black, Both and None. The selected option is olive. Because it is inside the options, a label beside the buttons under the board says which side the AI plays, and whether it is paused.
- **Stockfish strength.** A segmented control with Beginner, Easy, Casual and Rating, the default. The first three are easier than Stockfish's lowest rating. They show a short description and an approximate rating, estimated from games against Stockfish at its lowest rating. A change applies from Stockfish's next move and lasts through new games.
- **Stockfish rating.** Shown when Rating is selected. A slider over the ratings Stockfish supports, with full strength, the default, at the right end. A box beside it takes an exact rating. Empty means full strength, and a number outside the range becomes the nearest supported rating. A line below says that ratings are approximate.
- **Style.** A segmented control with Balanced, the default, Aggressive, Solid and Defensive, and a line that describes the selected one. It chooses between moves about as good as the one Stockfish picks at its strength, so it changes how Stockfish plays more than how well. A change applies from Stockfish's next move and lasts through new games. Best move, the evaluation bar and move ratings ignore it. `features/engine/styles.ts` holds what each style prefers.
- **New game.** It asks first, unless there is no game to lose. It keeps the side, the pause and the board's direction, and stops a running chat reply. The chat stays.
- **Undo and redo.** They stop at your turn, so undo also takes back the AI's reply. If there is no turn of yours to go back to, undo pauses the AI. Holding a button or its key keeps going at the speed the pieces move, and stops at your first turn instead of pausing the AI. The left and right arrow keys do the same as the buttons, except in a slider, a menu or a message being typed. An empty message box doesn't block them. `features/board/shortcuts.ts` lists the keys.
- **Play next move and pause.** The first has Stockfish play one move for the side to move, whatever "AI plays" says. In opening practice it plays the opening's next move. The second pauses and resumes the AI's own moves, and is disabled when "AI plays" is None. Choosing a side also resumes. On phones the label is on the line above the buttons.

### Source line

- "Not affiliated with Chess.com · Source and licenses", small and in `muted-foreground`, can be reached from every page. The link opens the public repository in a new tab, so the open game stays. The README there has the licenses, so the app has no credits page.
- It is at the end of the pages that scroll, and at the bottom of a lesson's panel. On the board's page it is the last thing in the options, so it takes no space from the board or the side panel.

### Best move

- "Show best move", a lightbulb under the board, draws the best move as a `board-arrow` arrow. Selecting it again plays the move, like a move the person made on the board. It uses no AI request. While Stockfish is still looking, selecting it again cancels.
- Escape hides the arrow without playing the move. So does a click on the board that selects no piece, such as on an empty square, and any change to the game.
- It is Stockfish's move at full strength, whatever strength it plays at. It comes from the same analysis as the evaluation bar and the move ratings, so playing it earns Best or Textbook.
- During opening practice it is still Stockfish's move, which may leave the opening. "Play next move" plays the opening's.
- It is disabled on the AI's turn unless the AI is paused, when the game is over, and where Stockfish failed, which has its own "Try again".

### Import game

- "Import game", under the board, opens a popover with a box to paste a game's PGN, the text that chess sites let you copy. It uses no AI request.
- The game opens before its first move, with the Summary tab selected. The right arrow key steps through it from any tab. Stockfish rates the moves in the background, starting with the position on the board, so everything stays usable.
- The board keeps its direction, because a pasted game doesn't say which side the person played.
- It replaces the current game, stops a running chat reply and ends opening practice. A line in the popover warns when there is a game to lose.
- The AI pauses, so it doesn't play into the game. It stays paused when the person tries another move. "Unpause AI" plays on from there, and a new game ends the pause.
- Clock times, comments and side variations are left out. Text that isn't one whole game stays in the box, with the reason under it. Only standard games from the normal starting position can be imported.
- Each way to import only has to hand over the game's moves and the players' names. `lib/review-game.ts` does the rest.

### Player search

- The field in the navbar takes a chess.com username and opens that player's [page](#player-page). It uses no login and no AI request.
- The browser remembers the last username that was found and fills it in. On a player's page the field has that player's name.
- Text that can't be a username stays in the field, with the reason beside it.

### Player page

- Each player has a page at `/player/<username>`, which can be shared. It lists their games of the last 90 days, the most it looks back. It uses no AI request and no Stockfish.
- The newest month shows as soon as it is here, and the older ones are added one after another. The page waits until it has 50 games or all of them, because the first days of a month can have too few.
  - Nothing on the page jumps while older games arrive. They only go to the end of the list, the time control the page opened on stays, and the list keeps its place.
  - A number that needs games from the chosen days that aren't here yet is a dash with "Loading". It never shows a count that is still growing. The line above the list says that the rest is loading. 7 or 30 days are often complete before 90.
  - When an older month can't be loaded, the games that are here stay. The line above the list says that older ones are missing, with "Try again" beside the heading, which carries on from there. The numbers cover the games that are here, in `muted-foreground`.
- Under the username, one segmented control chooses the time control and another 7, 30 or 90 days, the default. Everything on the page follows both, without loading anything again. The address keeps the choices, as in `?time=blitz&days=30`.
- The time controls are Rapid, Blitz, Bullet and Daily, because chess.com keeps a rating for each. Only those with games in the 90 days are shown. The page opens on the one with the most games among the first that are loaded.
- Three `card` boxes above the list show the rating, the games and the win rate. They are hidden when the chosen days have no games.
  - The rating is the one after the newest rated game. Under it is the change since the last rated game before the chosen days, or since the first one in them if there is none before. Unrated games don't count here.
  - The games are split into won, drawn and lost, including unrated ones, so the numbers match the list.
  - The win rate is the share of games won, so a draw is not a win. It is also shown as White and as Black. Each needs at least ten games, and shows a dash until then, because a few games say little.
- "How games end" has three `card` boxes that count why games were won, drawn and lost, such as by checkmate or on time. Every usual reason is always listed, even with 0, so the page keeps its height. A draw on time means that the other side had too few pieces to win.
- "Openings" has two lists: "Openings they play" are the player's own choice, and "Openings they face" are the opponent's. Each shows the five most played, with the player's side, the number of games and, from ten games, the share won. "Show all" lists the rest.
  - Beside each opening is a small board, 80px wide, with the position these games most often start with, seen from the player's side. It has at most five moves of each side and ends earlier where the games go different ways. The moves are compared as text, so no game is replayed for it. `chess-core/src/openings/usual-moves.ts` holds the rule.
  - "Both", "As White" and "As Black" choose which side's openings the section shows. The rest of the page stays. The address keeps the choice, as in `?side=white`.
  - Four `card` boxes above the lists name the openings that stand out: "Best opening" and "Worst opening" among those they play, "Best against" and "Biggest weakness" among those they face. They follow the chosen side and can be selected like the rows below.
  - Only openings with at least ten games can stand out, and few games count for less than many: each opening is compared as if it had 20 more games at the player's average. So the one with the highest win rate isn't always the best. With fewer than two such openings, or when all go equally well, the boxes show a dash. `features/player-games/opening-highlights.ts` holds the rule.
  - The side whose move gives an opening its name chose it, so the Sicilian Defense is played as Black and faced as White. An opening that both sides choose, such as the Four Knights Game, counts as played. `features/player-games/opening-role.ts` holds the rule.
  - The names come from chess.com, without the variation, because most variations have a single game. `chesscom/src/opening-name.ts` holds the rule. The board uses the Lichess list, so its name for a game can differ.
  - Games without a known opening aren't in these lists, but stay in the list of games.
  - Selecting an opening limits the list of games to it and scrolls there. Selecting it again, or "Show all games" beside the list's heading, goes back to all of them. The boxes keep covering all games. The address keeps the choice, as in `?opening=white:French+Defense`.
- A row shows the opponent and the result, and in `muted-foreground` the side the player had, the time control and the date. The list starts with 50 games, and "Show more" adds 50.
- Selecting a game opens it on the board like an [imported](#import-game) one, with the board turned to the side the player had. A line above the list warns when there is a game to lose.
- The back button returns to the same place in the list, without loading it again for ten minutes.
- Visiting the page keeps the game, the chat, an unsent message and the options. Stockfish waits until the board is back. A running chat reply carries on, unless another game is opened.
- Variants and games from another starting position are left out, with a line that says so. Another line says that a new game can take up to a day to appear, because chess.com updates its public data late.
- An unknown username says to check the spelling. When chess.com doesn't answer, or after too many searches in a minute, a line says why, with "Try again". Without games in the chosen days, one sentence says so.
- Don't copy chess.com's board colors, pieces, sounds or rating icons. Their terms for the public data ask for this.

### Openings page

- `/openings` shows the openings as cards, in one to three columns. It starts with 24, and "Show more" adds 24. The sorting and the search cover all of them, and changing either starts at 24 again. It uses no AI request and no Stockfish.
- No opening is written into the code. Names and moves come from the Lichess list in `apps/web/public/openings/`, and the order from how many Lichess games reached each one. Players of all ratings count, whatever the [Elo filter](#variations) says, so these pages have no filter. Only the [common mistakes](#common-mistakes-lesson) follow it. `chess-core/src/openings/opening-groups.ts` holds what counts as one opening, and `rank-by-games.ts` how the most played are found with few lookups.
- A gambit's accepted and declined lines belong to the gambit, so the Queen's Gambit is one opening.
- A card has a small board, the name, the moves and the number of games. The board is seen from the side whose move makes it this opening.
- "Top", the default, sorts by the number of games, and "Alphabetical" by name. An arrow button beside them turns the order around: down for the most played or Z first, up for the least played or A first. Choosing a sorting starts with the most played or with A.
- The numbers come with the app, so they are there almost at once. Where some have to be looked up, with "Top" the 12 most played appear one by one in their final order, and the others all at once after them, so no card moves. Empty cards keep their places. "Alphabetical" doesn't wait for the numbers.
- When Lichess doesn't answer, or after too many lookups in a minute, the openings without a number come after the others, those with the most named lines first. A line above says why, with "Try again".
- The search covers every opening, as the person types. The name of a variation finds its opening, so "Najdorf" shows the Sicilian Defense. The results follow the sorting, but matches in an opening's own name come first.
- The back button finds the page as it was.

### Opening page

- Each opening has a page such as `/openings/italian-game`, with its board and moves at the top and its variations below.
- The variations are cards like the openings', with the same order, loading and errors. The 12 most played show first, and "Show all" adds the rest, which have no number of games.
- Finer lines count towards their variation, so the page isn't a list of hundreds.
- "Learn it", the default, and "Play against it" above the variations choose the person's side in the lessons: the one that chose the opening, or the other one. The boards turn to that side. The address keeps the choice, as in `?play=against`. An opening without variations has no lessons, so it has no such choice.
- "Play against it" has two groups, so the page needs no labels on its cards. "Ways you can answer as Black" has the variations that the person's own move leads to, and "What White might play" the ones the opponent's move leads to. The colors follow the opening.
- The answers are only those where Stockfish rates each of the person's moves after the opening Best or Good. Best come first, then the most played. The cards don't show the rating, because the group already says that they are good. `features/opening-catalog/rate-answer.ts` and `good-answers.ts` hold the rules.
- The groups appear once the common answers are checked, with empty cards until then, so no card moves. "Show less common ones" adds the others to the end of both groups. Without a good answer, one sentence says so, and without anything for the opponent, the second group is left out. When Stockfish doesn't answer, a line says that some answers are missing, with "Try again".
- Selecting a variation opens its lessons: the [main line](#main-line-lesson) first, its [common mistakes](#common-mistakes-lesson), and a [full game](#full-game).

### Main line lesson

- Each variation has a page such as `/openings/italian-game/evans-gambit`, with a board for playing its main line. The person plays the side that chose the opening, or the other one with ["Play against it"](#opening-page), at the bottom, and the other side answers by itself. It uses no AI request.
- The line starts with the most played way into the variation. After that comes the most played move that Stockfish rates Best or Good, or Stockfish's own choice where few people have played. It goes on to at least move 8 and ends with the person's move. `features/opening-lesson/` holds the rules, and nothing is written for a single opening.
- The person can start right away, while the rest of the line is looked up.
- Another move goes back, and a line names it: "1. a3 isn't the move in this line. Try another one." Never call it wrong, because it can be a good move.
- "Show hint" draws the move as an arrow. "Start over" goes back to the first move. There are no explanations.
- At the end it says how many moves the person found on the first try without a hint, with "Practice again".
- When Lichess or Stockfish doesn't answer, the line ends early. A line says why, with "Try again", which carries on from there.
- The board is the lesson's own, so the open game and the chat stay as they were, until the person chooses "Analysis".
- From 1024px the page is laid out like the board's: the lesson is in a side panel of the same width, its buttons are under the board, and the board has the same size. `BoardStack` holds the size for both. Below 1024px the page scrolls, with the name and the choice of lesson above the board and the rest under it.
- The [evaluation bar](#evaluation-bar) is beside the board, in both lessons and the full game.
- "Analysis", under the board, takes the moves so far to the board's page, at the same position and from the same side. There they are like an opened game: the arrow keys step back through them, and another move starts a [branch](#branches). The Moves tab is selected and the AI is paused. The button works at any point of a lesson, but only at the end of a [full game](#full-game), and a lesson has no analysis of its own. It asks first if there is a game to lose.

### Common mistakes lesson

- "Common mistakes", beside "Main line" on a variation's page, lists bad moves that many people play against this variation. The person chooses one, the opponent plays it, and the person punishes it. It uses no AI request, and nothing is written for a single opening.
- It looks at each of the opponent's turns in the main line, from where the variation starts. What counts as popular and bad is the same as in [opening practice](#opening-practice), and it counts the players in the same [Elo filter](#variations). Rare moves and small slips are left out.
- "Elo" above the list is that filter. It is one choice for the whole app, so changing it here also changes the Popular moves tab. A change looks for the mistakes again, and the one on the board stays. The main line doesn't follow it, because it teaches the best moves.
- A row shows the move, its [rating](#move-ratings) and how many players make it. The rows come one by one in the order of the line, so none of them moves. Some variations have no common mistake at some ratings, or too few games to tell, and one sentence says so.
- Any move that Stockfish rates Best or Good counts. Before a close call is turned down, Stockfish looks at it for about a second longer, because the short search can undervalue a strong move. A weaker one goes back, and a line says that there is a better move. The opponent defends with Stockfish's best moves.
- It ends after three good moves, or at checkmate if that can be forced soon. Then it says how the chance to win changed and how many moves the person found on the first try without a hint.
- "Show hint", "Start over" and "Practice again" work as in the main line. There are no explanations.
- When Lichess or Stockfish doesn't answer, the mistakes that were found stay. A line says why, with "Try again".
- `features/opening-lesson/punishment.ts` holds the rules of the lesson, and `find-mistakes.ts` where it looks.

### Full game

- "Full game", beside "Common mistakes" on a variation's page, is a game against Stockfish from the first move to the last. It uses no AI request, and nothing is written for a single opening.
- Before it starts, the person chooses a side and the opponent's strength, while the board shows where the variation leads. The side starts as the one of the lessons. The strength is the same control and the same choice as [Stockfish strength](#components) on the board's page, and the style chosen there counts too.
- The opponent plays the variation's moves as long as the game follows them, in any order. The most played way into the variation comes first. After that, Stockfish plays at the chosen strength.
- The panel lists the variation's moves until it is reached. When the person plays another move, a line names it: "You left the opening with 2. a3. The game goes on." It isn't called wrong.
- Undo and redo work as on the board's page, with the buttons under the board, the arrow keys, and holding either. They stop at the person's turns, and undo does nothing before the first one. A new move replaces the ones taken back. They also work after the game has ended, so the person can play on from an earlier move.
- There is no hint. "New game" goes back to the choices, and asks first while a game is going on.
- It ends by checkmate or as a draw, also when a position comes up three times. Then "Analysis" takes the whole game to the board's page.
- A look at another lesson keeps the game. Leaving the page ends it.
- When Stockfish can't choose a move, a line says so with "Try again".
- `features/opening-lesson/variation-book.ts` holds what counts as following the variation, and `chess-core/src/game-result.ts` how a game ends.

### Side panel

- The right-hand panel, which is under the board below 1024px, has a tab for each question about the game, and the chat:
  - **Summary:** how did each side play? The [names](#player-names), [accuracy](#accuracy), [Elo guess](#approximate-elo) and [counts of the ratings](#rating-summary). An opened game starts here. Without any moves, one sentence says how to get some.
  - **Moves:** what happened, and what was better? The [game graph](#game-graph), [top moves](#top-moves) and [list of moves](#move-history). Selected at first. Until there is a game, it has the [welcome](#welcome) instead.
  - **Popular moves:** what do people play here? The [opening's name](#opening-name) and the [variations](#variations).
  - **[Chat](#chat)**
- A new feature about the game goes in the tab whose question it answers. `lib/game-tabs.tsx` lists what is in each. Add a tab only for a new question, because four just fit a phone, where they have less space around their names.
- Where the Moves tab is too short for everything, mostly on phones, it scrolls as a whole and the graph stays at its top.
- Switching tabs doesn't interrupt the rating of a game, because the evaluation bar beside the board runs it.
- Switching tabs keeps the messages, an unsent message and a running reply.
- The selected tab has a `primary` line under it. After a click, the arrow keys still move through the game. A tab reached by keyboard uses them to switch tabs.
- Opening practice sits above the tabs, so its buttons are always there. "Explain why" switches to Chat, where the answer appears.
- With the LLM [turned off](code-style.md#turning-the-llm-on-and-off), the panel has no Chat tab and no opening practice.

### Welcome

- Before there is a game, the Moves tab says what the app is for and offers three ways to start: "Find your games", "Paste a game" and "Learn an opening". It replaces the graph, the top moves and the list, which come with the first move or an opened game. A new game brings it back.
- The tabs stay as they are, and so does the board. On phones the tab scrolls when the welcome doesn't fit.
- "Find your games" puts the cursor in the [player search](#player-search) in the navbar. "Paste a game" opens the same popover as [Import game](#import-game), beside the box. "Learn an opening" leads to the [openings page](#openings-page).
- It is the app's only introduction. There is no landing page, so people can start right away.

### Move history

- The list of moves is in the Moves tab, one numbered pair per row. It scrolls to keep the current move visible.
- Selecting a move shows the position after it. That move has the `selected` background. Later moves turn `muted-foreground` and stay until a new move replaces them. In an opened game, a new move starts a [branch](#branches) instead.
- If it is the AI's turn at an earlier move, the AI pauses so it can't replace the later moves. It resumes by itself after a new move, or when the board reaches a position where it has nothing to replace.

### Branches

- In an opened game, pasted or from a player's page, a different move starts a branch and the game stays whole. In a game played here, a new move still replaces the later ones, because taking a move back there means playing on differently.
- Playing the game's own next move follows the game. Playing on after its last move is a branch too.
- The branch's moves are in the list, under the row of the move they replace, with a line along their left side. They have ratings like any other move.
- While the board shows the branch, a line above the list says after which move it left the game, with "Back to game", which returns to that move. Selecting a move of the game, or undoing past the start of the branch, also returns to the game.
- Undo, redo and the arrow keys stay in the branch. In a position of the game, redo follows the game.
- The branch stays in the list after going back, and selecting one of its moves returns to it. There is one branch at a time: another different move in the game replaces it, and a different move inside it replaces its later moves.
- The names, accuracy, Elo and game graph are about the game, so a branch doesn't change them. The graph's line stays where the branch left the game.
- Best move, the evaluation bar, the variations, the AI and the chat go by the position on the board.

### Move ratings

- The ratings are Textbook, Best, Good, Inaccuracy, Mistake and Blunder. Each move in the list has its own beside it.
- Textbook, Best and Good show only a dot in their color, so the words of the other three stand out. A tooltip names and explains every rating, and screen readers hear its name. The line under the [game graph](#game-graph) has the word for the current move, so the dot's color is never the only way to tell, also on touch screens.
- The word is `text-xs` Geist Sans. Each rating has its own [color](#rating-colors), on a `card` background so it stays readable on the current move's green.
- A rating goes by how much of the chance to win the move gave away, not by pawns, so a slip in a decided game stays small. Textbook means the position is in the openings list, even after a risky gambit, but a blunder keeps its own rating.
- The same game gets the same ratings, accuracy and Elo every time. Stockfish does a fixed amount of work for each position instead of thinking for a fixed time, so a slower device takes longer but finds the same. `EVALUATE_NODES` in `features/engine/evaluate-position.ts` holds the amount.
- "Analyzing" shows until the rating is ready. If Stockfish fails, a line above the list offers to try again.
- `features/ratings/rating-looks.ts` holds the words, the colors and which ratings are a dot, and `chess-core/src/rate-move.ts` the rules.

### Player names

- A line above the accuracy and the Elo names the two sides, each above its own numbers. An imported game shows the players' names. Without a name, as in a game played here, it says White or Black.
- A light or dark dot before each name says which color that player had. A name that doesn't fit is cut off, and a tooltip shows all of it with the color.
- The names last until a new game.
- They aren't beside the board, because the board would have to shrink to make room.

### Accuracy

- A line in the Summary tab shows how close each side's moves came to Stockfish's, from 0 to 100%. A tooltip explains it. It uses no AI request and no extra time from Stockfish, because it comes from the same analysis as the move ratings.
- It covers the whole game, including moves that were taken back but not a [branch](#branches), so stepping through a game doesn't change it.
- While moves are still being analyzed, it covers the ones from the start up to there, in `muted-foreground`, with "Analyzing" beside the [names](#player-names). If Stockfish fails, it says "Incomplete" there instead. The line for move ratings offers to try again.
- It follows the method Lichess uses, so the numbers are comparable, but they come from a quicker analysis. Chess.com uses its own method. `chess-core/src/game-accuracy.ts` holds the rules.

### Approximate Elo

- A line under the accuracy, "Elo guess", guesses each side's rating from this game alone, rounded to 100: `About 1200`. It uses no AI request and no extra time from Stockfish.
- Always say that it is a guess, in the label and with "About". One game says little about a player, so a bare number would look more exact than it is. A tooltip says that it can easily be off by 500 points. Don't use `±`, which is hard to read.
- It is on chess.com's scale, because most games come from there. Lichess's ratings run higher.
- Only moves made while the game was still open count. A side needs at least ten of them, and shows a dash until then. When neither side has enough, the line says so.
- Like the accuracy, it covers the whole game and is in `muted-foreground` while moves are being analyzed.
- If an imported game has the players' real ratings, never show them as the estimate.
- `chess-core/src/estimate-elo.ts` holds the formula and where it comes from.

### Rating summary

- "Move ratings", under the Elo, counts how many of each side's moves got each [rating](#move-ratings), under the [names](#player-names). It uses no AI request and no extra time from Stockfish.
- Every rating is always listed, even with 0, so the rows don't jump. The word has its rating color, and a 0 is in `muted-foreground`.
- Like the accuracy, it covers the whole game but not a [branch](#branches), and is in `muted-foreground` while moves are being analyzed.
- Its heading folds the counts away, mostly for phones. They start unfolded.
- A new rating gets its row by being added to `MOVE_RATINGS` in `chess-core/src/rate-move.ts`, which also holds the order.

### Game graph

- A graph at the top of the Moves tab shows who was winning after each move, from the first on the left to the last on the right. White's part is `foreground` and grows from the bottom, and Black's is `secondary`, like the evaluation bar. It doesn't turn with the board. The line across the middle is an even position.
- It shows the chance to win, not pawns, so a big lead that grows changes little. It uses no AI request and no extra time from Stockfish.
- Mistakes are marked with a dot and blunders with a diamond, in their [rating colors](#rating-colors). Inaccuracies are left out, so the marks stay few.
- Selecting a place shows the position there, like selecting a move in the list. A mark close to the pointer wins, because in a long game a move is only a few pixels wide.
- A `primary` line marks the position on the board, and a `muted-foreground` one the position under the mouse. The line of text below names that move with its rating and who is ahead.
- By keyboard it is a slider. Left and right go one move at a time, and Page Up and Page Down go to the mistake before or after.
- The part Stockfish hasn't reached yet stays empty and fills in from the left. Like the accuracy, the graph covers the whole game, including moves that were taken back.

### Top moves

- "Top moves", under the game graph, lists Stockfish's three best moves in the position on the board, each with its score, the move and what would likely follow. It works at every move of the game and in a [branch](#branches), and uses no AI request.
- `+0.3` means that White is ahead by 0.3 pawns, `-0.3` that Black is, and `+M3` that White can force checkmate in 3 moves. A tooltip says it in a sentence, with the whole line.
- The first move is always the [best move](#best-move), with the score of the evaluation bar. It comes from the same analysis, so it is there as soon as the bar is. The others come from a second, short search. They never score above the first, because two short searches can differ a little.
- The second search has its own engine, so it doesn't hold up the bar, the ratings or the AI. It starts once the board rests on a position, so holding an arrow key starts none, and never on the AI's turn.
- Selecting a move points it out with the [best move](#best-move)'s arrow, and selecting it again plays it. There is one arrow at a time: another move, or the lightbulb, takes it over. The move that has it is `selected`, and so is the lightbulb if it is the best one.
- Its heading folds the list away, which also stops the search. The list starts unfolded and keeps its height, so nothing below it jumps.
- `features/top-moves/constants.ts` holds how many moves it shows.

### Variations

- A tree in the Popular moves tab of the moves that can come next and the named openings they lead to. It uses no AI request.
- Each row is a move and the opening it reaches, without the part of the name its parent already says. A move without its own name says how many named lines it leads to, in `muted-foreground`.
- The percentage at the end of a row says how often the move is played, and the most played move comes first. A line above the rows says how many Lichess games that comes from, and warns when they are few. Bullet games don't count.
- Popular moves without a named opening are listed too, from 1% of the games.
- "Elo" beside the heading sets the players' ratings, from one of Lichess's rating groups to another. Both ends are menus, and one moves along when the other passes it.
- While the numbers load, and without them, the tree shows only the moves that lead to named openings, most named lines first. A line above the rows says why, with "Try again". Without a Lichess token it asks for one.
- The first move starts unfolded. The others unfold with a chevron. Each branch shows five moves, then "Show more".
- Selecting a row plays every move up to it, for both sides, even on the AI's turn. The AI and opening practice then carry on as after any move. Following the game's own later moves keeps them. Leaving them replaces them, or starts a [branch](#branches) in an opened game.
- It goes by the position, not the order of the moves. Where neither named openings nor played games are left, one sentence says so.
- Its heading folds it away.

### Evaluation bar

- A narrow bar along the left edge of the board shows who is ahead: `foreground` for White and `secondary` for Black. White's part is at White's side of the board, so it turns with the board.
- It is 24px wide, to fit `M12`. The board moves 14px right, half the bar and its gap, to make room in the page's padding, so it keeps its size on every screen.
- The score is inside the bar, at the end of the side that is ahead: `0.3` is a lead of 0.3 pawns, `M3` means that side can force checkmate in 3 moves, and a finished game shows its result. It uses Geist Sans, because Geist Mono is too wide for the bar. A tooltip says the same in a sentence.
- Stockfish always scores at full strength, whatever strength it plays at. The last score stays until the next one is ready.

### Opening name

- A `muted-foreground` label beside the buttons under the board names the current opening. On phones it shares the line with the "AI plays" label. A name that doesn't fit is cut off, so the board never moves.
- It goes by the position, not the order of the moves. Between and after the known positions it keeps the last name.
- It is hidden during opening practice, because the panel already names the opening.
- The Popular moves tab shows the whole name above the variations, also during practice. Before the first move it says "Starting position". The label under the board stays, because it shows with every tab.

### Opening practice

- It starts from the chat. A panel above the tabs names the opening and has a button to stop practicing.
- "Opponent plays" in the panel is a segmented control with Main line, the default, and Common mistakes. The choice lasts through other openings, and the chat can set it too.
- **Main line:** the other side answers with the known move that has the most named lines after it.
- **Common mistakes:** the other side plays bad moves that many people play at the ratings in the [Elo filter](#variations), according to Lichess and Stockfish. `features/common-mistakes/` holds what counts as popular and bad. New mistakes come first, so starting over shows another one. Then the mistakes and the opening's moves come up as often as people play them. Without a mistake it plays the opening.
  - The chat says how many players make the mistake and asks for the best reply. After the next answer it says what the reply did to the chance to win. A weaker reply can be undone to try again, and its note doesn't give the better move away.
  - After a mistake, leaving the opening is fine, so the panel offers "Start over" instead of the known moves.
  - If Lichess doesn't answer, the panel says so with "Try again", and the other side plays the main line meanwhile.
- After a move that isn't known, Stockfish answers. The panel names up to three known moves, with "Try again", which goes back to the opening, and "Explain why". Only the explanation uses the AI.
- The chat notes each of your moves with its answer in one `muted-foreground` line. It adds a sentence only when the game reaches a named variation, leaves the opening or runs out of known moves. These notes use no AI request.
- "Show hint" under the AI's newest reply draws the opening's next move as an arrow, without playing it. That isn't always Stockfish's best move. After a common mistake it draws Stockfish's best reply instead. It hides like the [best move](#best-move) arrow.
- While the AI is paused, a line under its newest reply says so, with "Unpause AI" and, while known moves remain, "Play next move", which steps through the opening for both sides. Otherwise both are hidden, because the AI answers by itself.
- When the known moves run out, Stockfish answers too. The panel offers to start over.
- It lasts through undo, pause and new games. Stopping it keeps the game and the side the AI plays.

### Chat

- Your messages are in a `secondary` bubble, aligned right, at most 85% of the panel's width.
- AI messages are plain text across the full width, with no bubble or avatar.
- Moves in AI text use Geist Mono. Selecting one shows that position on the board.
- When the AI changes the board, show a small `muted-foreground` line such as "Played 3. Bc4". It sits in the message at the point where it happened.
- Buttons for what to do next sit under the AI's newest reply, never under older ones, so they always fit the board. They are `secondary` and act without an AI request. `side-panel.tsx` passes them to the chat.
- Stream replies as they arrive. The send button becomes a stop button while the AI is replying.

## Motion

- A piece moves in 200ms. Hovers, menus and dialogs take 150ms. Use `ease-out`.
- Undo and redo show one move at a time. A taken piece stays until the other piece lands on it, and an undone capture uncovers it again. Quick presses skip ahead.
- Animate only to show what changed. No bouncing, confetti or looping effects.
- With `prefers-reduced-motion`, pieces and panels change instantly.

## Every feature needs these states

| State    | What to show                                                           |
| -------- | ---------------------------------------------------------------------- |
| Empty    | One sentence on what to do, plus up to three example prompts           |
| Loading  | A skeleton or a short label such as "Analyzing". Never block the board |
| Error    | What went wrong and a way to try again, next to where it happened      |
| Disabled | Lower contrast, plus a tooltip if the reason isn't obvious             |

## Accessibility

- Text has a contrast of at least 4.5:1. `foreground`, `heading` and `muted-foreground` meet this on every interface surface in the table. The rating and status colors meet it on `background` and `card`. Olive is for lines, fills and focus rings, which need 3:1, not for text. The usual gray and olive are too faint on `navbar`, so there `navbar-muted-foreground` replaces `muted-foreground` and `input`, and focus rings are `heading`.
- Never rely on color alone. Pair it with an icon, a label or a shape, for example "?!" beside an inaccuracy.
- Everything works by keyboard, with a visible olive focus ring. Moves can also be typed in the chat.
- Touch targets are at least 44px on touch screens.

## Wording

- Sentence case everywhere: "Reset board", not "Reset Board".
- Buttons start with a verb. Avoid "OK" and "Submit".
- Write plainly, and explain a chess term the first time the AI uses it.
- Use standard notation for moves: `Nf3`, `O-O`, `exd5`.

## Before you finish a screen

- [ ] Only tokens, no raw colors or custom spacing
- [ ] One olive main action at most
- [ ] Empty, loading and error states exist
- [ ] Works at 375px, 1024px and 1440px wide
- [ ] Works by keyboard
