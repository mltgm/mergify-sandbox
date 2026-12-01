import { describe, expect, it } from "vitest";
import {
  buildPrioritizedBatches,
  computeBatches,
  isPrEligible,
  sortQueueByPriority,
  type PullRequest,
} from "../src/queue.js";

describe("merge queue helpers (stable)", () => {
  it("accepts a non-draft PR with passing checks and ready label", () => {
    const pr: PullRequest = {
      id: 1,
      title: "feat: add batching",
      checksPassed: true,
      labels: ["ready", "enhancement"],
    };
    expect(isPrEligible(pr)).toBe(true);
  });

  it("rejects draft PRs or PRs with failing checks", () => {
    expect(
      isPrEligible({ id: 2, title: "wip", checksPassed: true, labels: ["ready"], draft: true }),
    ).toBe(false);
    expect(
      isPrEligible({ id: 3, title: "broken", checksPassed: false, labels: ["ready"] }),
    ).toBe(false);
  });

  it("splits queued PRs into deterministic batches", () => {
    expect(computeBatches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(() => computeBatches([1], 0)).toThrow("batchSize must be strictly positive");
  });

  it("orders queued PRs by priority then by PR id", () => {
    const prs: PullRequest[] = [
      { id: 10, title: "low fix", checksPassed: true, labels: ["ready"], priority: "low" },
      { id: 11, title: "default feat", checksPassed: true, labels: ["ready"] },
      { id: 12, title: "urgent hotfix", checksPassed: true, labels: ["ready"], priority: "high" },
      { id: 9, title: "earlier high", checksPassed: true, labels: ["ready"], priority: "high" },
    ];
    expect(sortQueueByPriority(prs).map((pr) => pr.id)).toEqual([9, 12, 11, 10]);
  });

  it("filters eligible PRs, orders by priority, and creates merge queue batches", () => {
    const prs: PullRequest[] = [
      { id: 1, title: "draft", checksPassed: true, labels: ["ready"], draft: true, priority: "high" },
      { id: 2, title: "low", checksPassed: true, labels: ["ready"], priority: "low" },
      { id: 3, title: "high", checksPassed: true, labels: ["ready"], priority: "high" },
      { id: 4, title: "normal", checksPassed: true, labels: ["ready"] },
    ];
    const batches = buildPrioritizedBatches(prs, 2);
    expect(batches.map((b) => b.map((pr) => pr.id))).toEqual([[3, 4], [2]]);
  });
});
