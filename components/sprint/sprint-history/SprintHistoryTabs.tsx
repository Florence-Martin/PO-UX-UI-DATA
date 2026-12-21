"use client";

import { LayoutGrid, ListTree } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import SprintFilter, {
  SprintFilterValue,
} from "@/components/searchbar/SprintFilter";
import { SprintHistoryTimeline } from "./SprintHistoryTimeline";

export function SprintHistoryTabs() {
  const [timeline, setTimeline] = useState(false);
  const [filter, setFilter] = useState<SprintFilterValue>("all");
  return (
    <section className="min-w-0 space-y-5" aria-label="Historique des sprints">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Vue de l’historique"
          className="flex gap-1 rounded-lg bg-muted p-1"
        >
          <Button
            size="sm"
            variant={timeline ? "ghost" : "secondary"}
            aria-pressed={!timeline}
            onClick={() => setTimeline(false)}
          >
            <LayoutGrid aria-hidden className="mr-2 size-4" />
            Cartes
          </Button>
          <Button
            size="sm"
            variant={timeline ? "secondary" : "ghost"}
            aria-pressed={timeline}
            onClick={() => setTimeline(true)}
          >
            <ListTree aria-hidden className="mr-2 size-4" />
            Timeline
          </Button>
        </div>
        <SprintFilter value={filter} onChange={setFilter} />
      </div>
      <SprintHistoryTimeline timeline={timeline} filter={filter} />
    </section>
  );
}
