// Next.js: this file runs in the browser because the person types here.
"use client";

import { usernameSchema } from "@checkpoint-chess/chesscom/player-games";
import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { Input } from "@checkpoint-chess/ui/components/input";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useEffect, useRef, useState } from "react";
import { PROBLEM_WORDS } from "../game-words";
import { useSavedUsername } from "../hooks/use-saved-username";

const INPUT_LABEL = "Chess.com username";

type PlayerSearchProps = {
  /** The player on the page. Without one, the last player found is filled in. */
  username?: string;
  /** The id of the text field, so that other code can find it. */
  inputId?: string;
};

/** A search for a chess.com player, which opens their page. */
export function PlayerSearch({ username, inputId }: PlayerSearchProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const savedUsername = useSavedUsername();
  // Null until the person types, so the known username can show.
  const [typed, setTyped] = useState<string | null>(null);
  const value = typed ?? username ?? savedUsername;

  // The board's search stays while another page hides it. React runs this when
  // it is hidden, so that it doesn't come back with an old name.
  useEffect(() => () => setTyped(null), []);

  function handleChange(text: string) {
    inputRef.current?.setCustomValidity("");
    setTyped(text);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const checked = usernameSchema.safeParse(value);
    if (checked.success) {
      router.push(`/player/${checked.data}`);
      return;
    }
    // The browser shows this beside the field until the text changes.
    inputRef.current?.setCustomValidity(PROBLEM_WORDS["invalid-username"]);
    inputRef.current?.reportValidity();
  }

  return (
    <search className="block w-full">
      <form onSubmit={handleSubmit} className="flex items-center gap-1">
        <Input
          ref={inputRef}
          id={inputId}
          aria-label={INPUT_LABEL}
          placeholder={INPUT_LABEL}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          value={value}
          onChange={(event) => handleChange(event.target.value)}
        />
        <IconButton
          type="submit"
          label="Find games"
          icon={<Search className="size-4" />}
          disabled={value.trim() === ""}
        />
      </form>
    </search>
  );
}
