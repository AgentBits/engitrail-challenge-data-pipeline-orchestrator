// How long to wait before a retry. The README gives the rule.

export interface BackoffOptions {
  baseDelayMs: number;
  maxDelayMs: number;
}

/**
 * Build me. The wait before retry number `retry` (1 for the first retry):
 * baseDelayMs * 2^(retry - 1), but never more than maxDelayMs.
 */
export function retryDelay(retry: number, options: BackoffOptions): number {
  throw new Error("retryDelay isn't built yet");
}
