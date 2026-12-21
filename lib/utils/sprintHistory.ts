import type { Sprint, SprintStoryResult } from "@/lib/types/sprint";
import type { UserStory } from "@/lib/types/userStory";

export function estimateSprint(ids: string[], stories: UserStory[]) {
  const points = Array.from(
    new Set(ids),
    (id) => stories.find((story) => story.id === id)?.storyPoints
  );
  if (points.some((value) => !Number.isFinite(value))) return null;
  return points.reduce<number>((sum, value) => sum + (value ?? 0), 0);
}

export function isStoryComplete(story: UserStory) {
  if (story.dodItems) {
    return (
      story.dodItems.length > 0 &&
      story.dodItems.every((item) => item.checked === true)
    );
  }
  const checks = Object.values(story.dodProgress ?? {});
  return checks.length === 6 && checks.every((value) => value === true);
}

function unidentifiedResult(id: string, story?: UserStory): SprintStoryResult {
  return {
    id,
    code: story?.code ?? "",
    title: story?.title ?? "Story introuvable",
    points: null,
    outcome: "unknown",
  };
}

// Seule la clôture peut transformer une DoD modifiable en preuve de livraison.
export function snapshotStory(
  sprintId: string,
  id: string,
  story?: UserStory,
  destination?: string,
  returnToBacklog = false
): SprintStoryResult {
  const result = unidentifiedResult(id, story);
  if (!story) return result;
  result.points = Number.isFinite(story.storyPoints) ? story.storyPoints : null;
  if (story.sprintId && story.sprintId !== sprintId) {
    return destination
      ? { ...result, outcome: "carried", destination }
      : result;
  }
  if (story.sprintId === null)
    return { ...result, outcome: "incomplete", destination: "Backlog" };
  if (isStoryComplete(story)) return { ...result, outcome: "delivered" };
  return {
    ...result,
    outcome: "incomplete",
    ...(returnToBacklog && { destination: "Backlog" }),
  };
}

export function getSprintReport(
  sprint: Pick<Sprint, "userStoryIds" | "closureStories">,
  stories: UserStory[] = []
) {
  const results = new Map(
    (sprint.closureStories ?? []).map((item) => [item.id, item])
  );
  // Pour les anciens sprints, seuls le titre et le code actuels sont indicatifs.
  for (const id of sprint.closureStories ? [] : (sprint.userStoryIds ?? [])) {
    if (!results.has(id))
      results.set(
        id,
        unidentifiedResult(
          id,
          stories.find((story) => story.id === id)
        )
      );
  }
  const items = Array.from(results.values());
  const total = (list: SprintStoryResult[]) =>
    list.reduce((sum, item) => sum + (item.points ?? 0), 0);
  const delivered = items.filter((item) => item.outcome === "delivered");
  const carried = items.filter((item) => item.outcome === "carried");
  const unknown =
    !sprint.closureStories || items.some((item) => item.outcome === "unknown");
  return {
    items,
    planned:
      !sprint.closureStories || items.some((item) => item.points === null)
        ? null
        : total(items),
    delivered: total(delivered),
    carried: total(carried),
    partialVelocity: unknown || delivered.some((item) => item.points === null),
    partialCarry: unknown || carried.some((item) => item.points === null),
  };
}
