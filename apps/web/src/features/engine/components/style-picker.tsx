// Next.js: this file runs in the browser because the picker changes a setting.
"use client";

import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { useId } from "react";
import { STYLE_LABELS } from "../style-labels";
import { useStyleStore } from "../style-store";
import { STYLES } from "../styles";

const OPTIONS = STYLES.map((style) => ({
  value: style,
  label: STYLE_LABELS[style].name,
}));

/** Chooses which moves Stockfish prefers, separately from its strength. */
export function StylePicker() {
  const labelId = useId();
  const style = useStyleStore((state) => state.style);
  const setStyle = useStyleStore((state) => state.setStyle);

  return (
    <div className="flex flex-col gap-2 text-sm">
      <span id={labelId} className="font-medium">
        Style
      </span>
      <SegmentedControl
        aria-labelledby={labelId}
        options={OPTIONS}
        value={style}
        onValueChange={setStyle}
      />
      <p role="status" className="text-muted-foreground">
        {STYLE_LABELS[style].description}
      </p>
    </div>
  );
}
