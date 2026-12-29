// Next.js: this file runs in the browser because its buttons and keys change a
// game. It says so itself because board-screen.tsx, on the server, also imports
// this feature.
"use client";

import { Redo2, Undo2 } from "lucide-react";
import type { TakeStep } from "../hold-step";
import { useShortcuts } from "../hooks/use-shortcuts";
import { StepButton } from "./step-button";

type StepButtonsProps = {
  canUndo: boolean;
  canRedo: boolean;
  /** Pass the same function each time, because a new one ends a hold. */
  takeStep: TakeStep;
};

/** Undo and redo, also with the arrow keys. Show them for one game at a time. */
export function StepButtons({ canUndo, canRedo, takeStep }: StepButtonsProps) {
  useShortcuts(takeStep);
  return (
    <>
      <StepButton
        action="undoMove"
        label="Undo move"
        icon={<Undo2 className="size-4" />}
        disabled={!canUndo}
        takeStep={takeStep}
      />
      <StepButton
        action="redoMove"
        label="Redo move"
        icon={<Redo2 className="size-4" />}
        disabled={!canRedo}
        takeStep={takeStep}
      />
    </>
  );
}
