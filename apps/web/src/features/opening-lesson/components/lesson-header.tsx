import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import {
  BackLink,
  openingPath,
  type PlayRole,
} from "@/features/opening-catalog";
import { SIDE_NAMES, type Side } from "../sides";

export type LessonKind = "mainLine" | "mistakes" | "fullGame";

const KIND_OPTIONS = [
  { value: "mainLine", label: "Main line" },
  { value: "mistakes", label: "Common mistakes" },
  { value: "fullGame", label: "Full game" },
] as const;

type LessonHeaderProps = {
  openingName: string;
  variationName: string;
  role: PlayRole;
  side: Side;
  kind: LessonKind;
  onKindChange: (kind: LessonKind) => void;
};

/** Names the variation and chooses what to practice in it. */
export function LessonHeader({
  openingName,
  variationName,
  role,
  side,
  kind,
  onKindChange,
}: LessonHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-border px-4 pt-4 text-sm lg:col-start-2 lg:border-l">
      <BackLink href={openingPath(openingName, role)}>All variations</BackLink>
      <div className="flex flex-col gap-1">
        <h1 className="font-semibold text-2xl text-heading">{variationName}</h1>
        <p className="text-muted-foreground">
          {role === "against" && "Against the "}
          {openingName}.{/* The person chooses the side of a full game. */}
          {kind !== "fullGame" && ` You play ${SIDE_NAMES[side]}.`}
        </p>
      </div>
      <SegmentedControl
        aria-label="Practice"
        options={KIND_OPTIONS}
        value={kind}
        onValueChange={onKindChange}
        className="self-start"
      />
    </div>
  );
}
