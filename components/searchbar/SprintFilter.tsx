"use client";

export type SprintFilterValue = "all" | "last3" | "last6";

export default function SprintFilter({
  value,
  onChange,
}: {
  value: SprintFilterValue;
  onChange: (value: SprintFilterValue) => void;
}) {
  return (
    <select
      aria-label="Période de l’historique"
      value={value}
      onChange={(event) => onChange(event.target.value as SprintFilterValue)}
      className="rounded-md border bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
    >
      <option value="all">Tous les sprints</option>
      <option value="last3">3 derniers sprints</option>
      <option value="last6">6 derniers sprints</option>
    </select>
  );
}
