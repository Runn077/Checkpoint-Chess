import { usernameSchema } from "@checkpoint-chess/chesscom/player-games";

// Keeps the app's old name, because renaming it would lose usernames already saved.
const STORAGE_KEY = "chess-chat:chesscom-username";

/** The last username that was found, or an empty text. */
export function readSavedUsername(): string {
  try {
    const saved = usernameSchema.safeParse(localStorage.getItem(STORAGE_KEY));
    return saved.success ? saved.data : "";
  } catch (error) {
    // Some privacy settings block storage. The search works without it.
    console.warn("Reading the saved username failed:", error);
    return "";
  }
}

export function saveUsername(username: string) {
  try {
    localStorage.setItem(STORAGE_KEY, username);
  } catch (error) {
    console.warn("Saving the username failed:", error);
  }
}
