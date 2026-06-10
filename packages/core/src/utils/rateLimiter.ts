import { sleep } from './retry';

export class TokenRateLimiter {
  private tokens: number;
  private lastRefill: number;

  constructor(
    private maxTokens: number,
    private refillRatePerMs: number
  ) {
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
  }

  private refill() {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    this.tokens = Math.min(this.maxTokens, this.tokens + elapsed * this.refillRatePerMs);
    this.lastRefill = now;
  }

  async acquire(tokensRequired: number): Promise<void> {
    while (true) {
      this.refill();
      if (this.tokens >= tokensRequired) {
        this.tokens -= tokensRequired;
        return;
      }
      const waitTime = (tokensRequired - this.tokens) / this.refillRatePerMs;
      await sleep(Math.ceil(waitTime));
    }
  }
}
