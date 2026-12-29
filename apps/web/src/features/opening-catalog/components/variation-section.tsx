import { type ReactNode, useId } from "react";

type VariationSectionProps = {
  heading: string;
  children: ReactNode;
};

/** A titled part of an opening's page. */
export function VariationSection({ heading, children }: VariationSectionProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <h2 id={headingId} className="font-semibold text-heading text-xl">
        {heading}
      </h2>
      {children}
    </section>
  );
}
