import { describe, expect, it } from "vitest";
import { computeBatches, isPrEligible, type PullRequest } from "../src/queue.js";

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
});
