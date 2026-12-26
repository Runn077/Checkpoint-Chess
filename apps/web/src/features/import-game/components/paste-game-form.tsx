import { type FinishedGame, parsePgn } from "@checkpoint-chess/chess-core";
import { Button } from "@checkpoint-chess/ui/components/button";
import { Textarea } from "@checkpoint-chess/ui/components/textarea";
import { type SubmitEvent, useId, useState } from "react";

type PasteGameFormProps = {
  onImport: (game: FinishedGame) => void;
};

/** A box to paste a game in. A game that can't be read stays, to correct it. */
export function PasteGameForm({ onImport }: PasteGameFormProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const [pgn, setPgn] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleChange(text: string) {
    setPgn(text);
    setError(null);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const game = parsePgn(pgn);
    if (game.ok) onImport(game.value);
    else setError(game.error);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor={id} className="font-medium text-sm">
        Paste a game
      </label>
      <p id={hintId} className="text-muted-foreground text-sm">
        Use the game's PGN, the text that chess.com and Lichess let you copy
        when you share a game.
      </p>
      <Textarea
        id={id}
        className="min-h-24"
        placeholder="1. e4 e5 2. Nf3 Nc6"
        spellCheck={false}
        aria-invalid={error !== null}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        value={pgn}
        onChange={(event) => handleChange(event.target.value)}
      />
      {error && (
        <p id={errorId} role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pgn.trim() === ""}>
        Import game
      </Button>
    </form>
  );
}
