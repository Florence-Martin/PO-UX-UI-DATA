"use client";

import type { SprintFilterValue } from "@/components/searchbar/SprintFilter";
import { useTimeline } from "@/context/TimelineContext";
import { SprintHistoryCard } from "./SprintHistoryCard";
import type { Sprint } from "@/lib/types/sprint";

function dateOf(value: Sprint["startDate"] | Date) {
  return value instanceof Date ? value : value.toDate();
}

export function SprintHistoryTimeline({
  timeline,
  filter,
}: {
  timeline: boolean;
  filter: SprintFilterValue;
}) {
  const { sprints, loading } = useTimeline();
  const past = sprints
    .filter((sprint) => sprint.status === "done")
    .sort(
      (a, b) =>
        dateOf(b.closedAt ?? b.endDate).getTime() -
          dateOf(a.closedAt ?? a.endDate).getTime() ||
        dateOf(b.startDate).getTime() - dateOf(a.startDate).getTime() ||
        b.title.localeCompare(a.title, "fr", { numeric: true })
    );
  const limit = { all: past.length, last3: 3, last6: 6 }[filter];
  if (!past.length)
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {loading
          ? "Chargement des sprints…"
          : "Aucun sprint terminé à afficher."}
      </p>
    );

  return (
    <ol
      className={
        timeline
          ? "ml-2 space-y-6 border-l-2 border-primary/30 pl-4 sm:pl-8"
          : "grid gap-4 lg:grid-cols-2 2xl:grid-cols-3"
      }
    >
      {past.slice(0, limit).map((sprint) => (
        <li key={sprint.id} className="relative min-w-0">
          {timeline && (
            <div className="mb-2 flex items-center text-sm font-medium">
              <span
                aria-hidden
                className="absolute -left-[23px] size-3 rounded-full bg-primary ring-4 ring-background sm:-left-[39px]"
              />
              {sprint.closedAt ? "Clôture" : "Fin prévue"} ·{" "}
              {dateOf(sprint.closedAt ?? sprint.endDate).toLocaleDateString(
                "fr-FR",
                { dateStyle: "long" }
              )}
            </div>
          )}
          <SprintHistoryCard sprint={sprint} />
        </li>
      ))}
    </ol>
  );
}
