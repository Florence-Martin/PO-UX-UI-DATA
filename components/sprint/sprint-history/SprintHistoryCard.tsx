"use client";

import type { Sprint } from "@/lib/types/sprint";
import { useTimeline } from "@/context/TimelineContext";
import { getSprintReport } from "@/lib/utils/sprintHistory";
import { SprintMeetingDetails } from "./SprintMeetingDetails";
import { SprintUserStories } from "./SprintUserStories";

function formatDate(value: Sprint["startDate"] | Date) {
  return (value instanceof Date ? value : value.toDate()).toLocaleDateString(
    "fr-FR",
    { dateStyle: "medium" }
  );
}

function points(count: number | null, partial = false) {
  if (count === null || (partial && !count)) return "Indéterminé";
  return `${partial ? "≥ " : ""}${count} ${count === 1 ? "pt" : "pts"}`;
}

export function SprintHistoryCard({ sprint }: { sprint: Sprint }) {
  const { userStories } = useTimeline();
  const report = getSprintReport(sprint, userStories);
  return (
    <article className="flex h-full min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground shadow-sm [overflow-wrap:anywhere] sm:p-5">
      <header className="space-y-1">
        <h3 className="text-lg font-semibold">{sprint.title}</h3>
        <p className="text-sm text-muted-foreground">
          {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)}
        </p>
        {sprint.goal && <p className="pt-1 text-sm">{sprint.goal}</p>}
      </header>
      <dl className="flex flex-wrap gap-3 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
        <div className="min-w-20 flex-1">
          <dt>
            {sprint.initialPoints != null
              ? "Estimation initiale"
              : "Estimés à la clôture"}
          </dt>
          <dd className="mt-1 font-semibold text-foreground">
            {points(sprint.initialPoints ?? report.planned)}
          </dd>
        </div>
        <div className="min-w-20 flex-1">
          <dt>Livrés (vélocité)</dt>
          <dd className="mt-1 font-semibold text-foreground">
            {points(report.delivered, report.partialVelocity)}
          </dd>
        </div>
        <div className="min-w-20 flex-1">
          <dt>Reportés</dt>
          <dd className="mt-1 font-semibold text-foreground">
            {points(report.carried, report.partialCarry)}
          </dd>
        </div>
      </dl>
      {!sprint.closureStories && (
        <p className="text-xs text-muted-foreground">
          Bilan de clôture indisponible. Les intitulés actuels sont indiqués à
          titre de repère.
        </p>
      )}
      <SprintUserStories items={report.items} />
      <div className="mt-auto space-y-3">
        <SprintMeetingDetails sprint={sprint} kind="review" />
        <SprintMeetingDetails sprint={sprint} kind="retrospective" />
      </div>
    </article>
  );
}
