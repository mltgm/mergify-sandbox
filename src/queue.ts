export type QueuePriority = "low" | "normal" | "high";

export interface PullRequest {
  id: number;
  title: string;
  checksPassed: boolean;
  labels: string[];
  draft?: boolean;
  priority?: QueuePriority;
}

const PRIORITY_RANK: Record<QueuePriority, number> = {
  high: 0,
  normal: 1,
  low: 2,
};

export function isPrEligible(pr: PullRequest, requiredLabel = "ready"): boolean {
  return !pr.draft && pr.checksPassed && pr.labels.includes(requiredLabel);
}

export function sortQueueByPriority(prs: readonly PullRequest[]): PullRequest[] {
  return [...prs].sort((a, b) => {
    const rankDiff = PRIORITY_RANK[a.priority ?? "normal"] - PRIORITY_RANK[b.priority ?? "normal"];
    return rankDiff !== 0 ? rankDiff : a.id - b.id;
  });
}

export function computeBatches<T>(items: readonly T[], batchSize: number): T[][] {
  if (batchSize <= 0) {
    throw new Error("batchSize must be strictly positive");
  }
  const batches: T[][] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    batches.push(items.slice(i, i + batchSize));
  }
  return batches;
}

export function buildPrioritizedBatches(
  prs: readonly PullRequest[],
  batchSize: number,
  requiredLabel = "ready",
): PullRequest[][] {
  const eligible = prs.filter((pr) => isPrEligible(pr, requiredLabel));
  const sorted = sortQueueByPriority(eligible);
  return computeBatches(sorted, batchSize);
}
