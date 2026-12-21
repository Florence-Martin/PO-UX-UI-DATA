import {
  estimateSprint,
  getSprintReport,
  isStoryComplete,
  snapshotStory,
} from "@/lib/utils/sprintHistory";
import type { UserStory } from "@/lib/types/userStory";

function story(id: string, storyPoints: number, checked = true): UserStory {
  return {
    id,
    code: id,
    title: "Titre initial",
    sprintId: "31",
    storyPoints,
    description: "",
    acceptanceCriteria: "",
    priority: "medium",
    dodItems: [{ id: "criterion", text: "Validation", order: 1, checked }],
  };
}

it("fige les deux reports du sprint 31, y compris une DoD validée", () => {
  const stories = [story("US-018", 5, false), story("US-036", 5)];
  const userStoryIds = stories.map((item) => item.id);
  const closureStories = stories.map((item) =>
    snapshotStory("31", item.id, { ...item, sprintId: "32" }, "Sprint 32")
  );
  stories[1].storyPoints = 13;
  stories[1].title = "Nouveau titre";
  const report = getSprintReport({ userStoryIds, closureStories }, stories);
  expect(report).toMatchObject({
    planned: 10,
    delivered: 0,
    carried: 10,
    partialVelocity: false,
  });
  expect(report.items).toHaveLength(2);
  for (const result of report.items)
    expect(result).toMatchObject({
      destination: "Sprint 32",
      outcome: "carried",
      title: "Titre initial",
    });
});

it("distingue estimation initiale, livraison, retour au backlog et report sans doublon", () => {
  const items = [story("a", 3), story("b", 5, false), story("c", 8)];
  const ids = ["a", "b", "a", "c"];
  expect(estimateSprint(ids, items)).toBe(16);
  items[0].storyPoints = 2;
  const a = snapshotStory("31", "a", items[0]);
  const b = snapshotStory("31", "b", items[1], undefined, true);
  const c = snapshotStory(
    "31",
    "c",
    { ...items[2], sprintId: "32" },
    "Sprint 32"
  );
  expect(b).toMatchObject({ outcome: "incomplete", destination: "Backlog" });
  const result = getSprintReport({
    userStoryIds: ids,
    closureStories: [a, b, a, c],
  });
  expect(result).toMatchObject({
    planned: 15,
    delivered: 2,
    carried: 8,
    partialVelocity: false,
  });
  expect(result.items).toHaveLength(3);
});

it("ne déduit ni livraison ni estimation passée d’une story actuelle", () => {
  const result = getSprintReport({ userStoryIds: ["a", "a", "missing"] }, [
    story("a", 8),
  ]);
  expect(result).toMatchObject({
    planned: null,
    partialVelocity: true,
    partialCarry: true,
  });
  expect(result.items.map((item) => item.outcome)).toEqual([
    "unknown",
    "unknown",
  ]);
});

it("signale les points manquants sans perdre les livraisons connues", () => {
  const result = getSprintReport({
    userStoryIds: ["a", "b"],
    closureStories: [
      snapshotStory("31", "a", story("a", 5)),
      snapshotStory("31", "b"),
    ],
  });
  expect(result).toMatchObject({
    planned: null,
    delivered: 5,
    partialVelocity: true,
  });
});

it("donne priorité à la DoD courante, même vide, et accepte les anciens critères complets", () => {
  const legacy = {
    ...story("old", 3),
    dodItems: undefined,
    dodProgress: {
      codeReviewed: true,
      testsWritten: true,
      testedLocally: true,
      testedStaging: true,
      documentationUpdated: true,
      ticketDone: true,
    },
  };
  expect(isStoryComplete(legacy)).toBe(true);
  expect(isStoryComplete({ ...legacy, dodItems: [] })).toBe(false);
  expect(
    isStoryComplete({ ...legacy, dodItems: story("a", 1, false).dodItems })
  ).toBe(false);
});
