// Next.js: this file runs in the browser because tabs switch on a click.
"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@checkpoint-chess/ui/components/tabs";
import type { ReactNode } from "react";
import { useSidePanelStore } from "./side-panel-store";

export type PanelTab = {
  /** One of TABS. */
  id: string;
  label: string;
  content: ReactNode;
  /** Whether it stays mounted while hidden, to keep what it remembers. */
  isKeptMounted?: boolean;
};

/** The side panel's tabs, in the order they are given. */
export function PanelTabs({ tabs }: { tabs: PanelTab[] }) {
  const { tab, setTab } = useSidePanelStore();

  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      className="flex min-h-0 flex-1 flex-col"
    >
      <TabsList aria-label="Side panel">
        {tabs.map(({ id, label }) => (
          <TabsTrigger key={id} value={id}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(({ id, content, isKeptMounted }) => (
        <TabsContent
          key={id}
          value={id}
          forceMount={isKeptMounted || undefined}
          className="min-h-0 flex-1"
        >
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
