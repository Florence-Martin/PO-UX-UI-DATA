import type { SprintStoryResult } from "@/lib/types/sprint";

const labels = {
  delivered: "Livrée",
  incomplete: "Incomplète",
  carried: "Reportée",
  unknown: "Statut indéterminé",
};

export function SprintUserStories({ items }: { items: SprintStoryResult[] }) {
  if (!items.length)
    return (
      <p className="text-sm text-muted-foreground">Aucune story enregistrée.</p>
    );
  return (
    <ul className="divide-y text-sm">
      {items.map((item) => (
        <li key={item.id} className="space-y-1 py-2">
          <p>
            <strong>{item.code}</strong> {item.title}
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-xs">
            <span
              className={
                item.outcome === "delivered"
                  ? "text-emerald-700 dark:text-emerald-400"
                  : item.outcome === "carried"
                    ? "text-blue-700 dark:text-blue-300"
                    : "text-muted-foreground"
              }
            >
              {labels[item.outcome]}
              {item.destination && ` → ${item.destination}`}
            </span>
            {item.points !== null && (
              <span className="font-medium tabular-nums">
                {item.points} pts
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
