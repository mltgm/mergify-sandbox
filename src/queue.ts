export interface PullRequest {
  id: number;
  title: string;
  checksPassed: boolean;
  labels: string[];
  draft?: boolean;
}

export function isPrEligible(pr: PullRequest, requiredLabel = "ready"): boolean {
  return !pr.draft && pr.checksPassed && pr.labels.includes(requiredLabel);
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
