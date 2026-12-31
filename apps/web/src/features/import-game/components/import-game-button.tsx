import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import { Import } from "lucide-react";
import type { ComponentProps } from "react";
import { IMPORT_LABEL } from "../constants";
import { ImportGamePopover } from "./import-game-popover";

type ImportGameButtonProps = Pick<
  ComponentProps<typeof ImportGamePopover>,
  "onImport"
>;

/** The button under the board that opens the ways to import a game. */
export function ImportGameButton({ onImport }: ImportGameButtonProps) {
  return (
    <ImportGamePopover side="top" onImport={onImport}>
      <IconButton label={IMPORT_LABEL} icon={<Import className="size-4" />} />
    </ImportGamePopover>
  );
}
