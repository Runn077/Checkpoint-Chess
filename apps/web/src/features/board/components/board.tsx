// Next.js: this file runs in the browser because the board library uses React
// state and effects. Next.js still sends its first HTML from the server.
"use client";

import { Chessboard } from "react-chessboard";
import { boardTheme } from "../board-theme";

/** The largest square board that fits its parent. */
export function Board() {
  return (
    <div
      role="img"
      aria-label="Chessboard in the starting position"
      className="@container-size flex size-full items-center justify-center"
    >
      {/* The library makes every piece a tab stop. Until pieces can move, inert skips them. */}
      <div
        inert
        className="aspect-square w-[min(100cqw,100cqh)] overflow-hidden rounded-sm"
      >
        {/* With no position set, the library shows the starting one. */}
        <Chessboard options={boardTheme} />
      </div>
    </div>
  );
}
