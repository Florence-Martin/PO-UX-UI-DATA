/** @jest-environment jsdom */
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SprintHistoryTabs } from "@/components/sprint/sprint-history/SprintHistoryTabs";
import { updateSprint } from "@/lib/services/sprintService";

jest.mock("@/lib/services/sprintService", () => ({ updateSprint: jest.fn() }));
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/context/TimelineContext", () => ({
  useTimeline: () => mockContext,
}));

const past = Array.from({ length: 7 }, (_, i) => ({
  id: String(i),
  title: `Sprint ${i}`,
  status: "done",
  startDate: new Date(2026, 0, i + 1),
  endDate: new Date(2026, 0, i + 2),
  closedAt: new Date(2026, 0, i + 3),
  hasReview: true,
  hasRetrospective: true,
  userStoryIds: [],
}));
const mockContext = {
  sprints: past,
  userStories: [],
  loading: false,
  refetch: jest.fn(),
};
let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  mockContext.sprints = [
    ...past,
    { ...past[0], title: "Actif", status: "active" },
  ];
  act(() => root.render(<SprintHistoryTabs />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

it("conserve l’ordre, les filtres et les bilans entre les deux vues", () => {
  const select = container.querySelector("select")!;
  const views = container.querySelectorAll<HTMLButtonElement>(
    '[role="group"] button'
  );
  for (const count of [3, 6, 7]) {
    act(() => {
      select.value = count === 7 ? "all" : `last${count}`;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const cards = () =>
      Array.from(container.querySelectorAll("article"), (el) => el.textContent);
    const before = cards();
    expect(before).toHaveLength(count);
    expect(before[0]).toContain("Sprint 6");
    act(() => views[1].click());
    expect(views[1].getAttribute("aria-pressed")).toBe("true");
    expect(cards()).toEqual(before);
    act(() => views[0].click());
  }
});

it("affiche un état vide sans sprint clôturé", () => {
  mockContext.sprints = [];
  act(() => root.render(<SprintHistoryTabs />));
  expect(container.textContent).toContain("Aucun sprint terminé");
});

it("enregistre chaque réunion séparément et relit les dates sans utiliser closedAt", async () => {
  const card = () => container.querySelector("article")!;
  expect(card().querySelectorAll("time")).toHaveLength(0);
  for (const [index, date, notes] of [
    [0, "2026-01-08", "Revue produit"],
    [1, "", "À retenir"],
  ] as const) {
    const section = card().querySelectorAll("section")[index];
    act(() => section.querySelector("button")!.click());
    section.querySelector("input")!.value = date;
    section.querySelector("textarea")!.value = notes;
    await act(async () => {
      section.querySelector("form")!.requestSubmit();
    });
    expect(updateSprint).toHaveBeenLastCalledWith(
      "6",
      index === 0
        ? { review: { date, notes }, hasReview: true }
        : { retrospective: { date, notes }, hasRetrospective: true }
    );
    mockContext.sprints[6] = {
      ...mockContext.sprints[6],
      ...(updateSprint as jest.Mock).mock.lastCall[1],
    };
  }
  act(() => root.render(<SprintHistoryTabs key="reload" />));
  expect(card().textContent).toContain("08/01/2026");
  expect(card().textContent).toContain("Revue produit");
  expect(card().textContent).toContain("À retenir");
  expect(card().textContent).toContain("Date non renseignée");
});
