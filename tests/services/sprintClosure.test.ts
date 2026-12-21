import { closeSprint } from "@/lib/services/sprintService";
import { runTransaction } from "firebase/firestore";

jest.mock("@/lib/firebase", () => ({ db: {} }));
jest.mock("firebase/firestore", () => ({
  collection: jest.fn(),
  doc: (...args: string[]) => ({ id: args.at(-1) }),
  Timestamp: { now: () => "now" },
  runTransaction: jest.fn(),
}));

function mockTransaction(data: Record<string, unknown>) {
  const update = jest.fn();
  const get = async ({ id }: { id: string }) => ({ data: () => data[id] });
  (runTransaction as jest.Mock).mockImplementation((_db, run) =>
    run({ get, update })
  );
  return update;
}

it("clôture en une transaction sans écraser un report ni inventer de réunion", async () => {
  const done = { storyPoints: 3, dodItems: [{ checked: true }], sprintId: "s" };
  const update = mockTransaction({
    s: { status: "active", userStoryIds: ["a", "b", "a", "c"] },
    a: done,
    b: { ...done, dodItems: [] },
    c: { ...done, sprintId: "next" },
    next: { title: "Sprint 32" },
  });
  const summary = await closeSprint("s", {
    shouldHandleIncompleteUserStories: true,
  });
  expect(summary).toMatchObject({ moved: 1, completed: 1 });
  expect(update).toHaveBeenCalledTimes(2);
  expect(update).toHaveBeenCalledWith(
    { id: "b" },
    { sprintId: null, badge: null }
  );
  const patch = update.mock.calls[1][1];
  expect(patch).toMatchObject({
    status: "done",
    isActive: false,
    velocity: 3,
    userStoryIds: ["a", "b", "c"],
    closureStories: [
      { outcome: "delivered" },
      { outcome: "incomplete", destination: "Backlog" },
      { outcome: "carried", destination: "Sprint 32" },
    ],
  });
  expect(patch).not.toHaveProperty("hasReview");
  expect(patch).not.toHaveProperty("hasRetrospective");
});

it("refuse de recalculer une clôture existante", async () => {
  const update = mockTransaction({ s: { status: "done" } });
  await expect(closeSprint("s")).rejects.toThrow("déjà clôturé");
  expect(update).not.toHaveBeenCalled();
});
