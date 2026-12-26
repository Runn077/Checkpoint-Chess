import {
  createOpeningIndex,
  type OpeningLine,
} from "@checkpoint-chess/chess-core";

// Runs in its own thread, because playing through the whole list takes more
// than a second and would freeze the board.
self.onmessage = ({ data }: MessageEvent<OpeningLine[]>) => {
  self.postMessage(createOpeningIndex(data));
};
