/**
 * Safety control mechanisms to prevent infinite loops and resource exhaustion
 */

import type { SafetyConfig } from './types';
import { SafetyLimitError } from './types';

export class SafetyController {
  private config: SafetyConfig;
  private startTime: number;
  private iterationCount: number = 0;
  private startDate: Date;

  constructor(config: SafetyConfig, startDate: Date) {
    this.config = config;
    this.startDate = startDate;
    this.startTime = Date.now();
  }

  /**
   * Check if we've exceeded any safety limits
   */
  check(currentDate: Date): void {
    // Check timeout
    const elapsed = Date.now() - this.startTime;
    if (elapsed > this.config.timeout) {
      throw new SafetyLimitError(`Operation timeout: exceeded ${this.config.timeout}ms limit`);
    }

    // Check iteration count
    this.iterationCount++;
    if (this.iterationCount > this.config.maxIterations) {
      throw new SafetyLimitError(`Max iterations exceeded: ${this.config.maxIterations}`);
    }

    // Check max duration (in years from start date)
    const maxDate = new Date(this.startDate);
    maxDate.setUTCFullYear(maxDate.getUTCFullYear() + this.config.maxDuration);
    if (currentDate > maxDate) {
      throw new SafetyLimitError(`Max duration exceeded: ${this.config.maxDuration} years from start date`);
    }
  }

  /**
   * Reset the controller for a new operation
   */
  reset(): void {
    this.startTime = Date.now();
    this.iterationCount = 0;
  }

  /**
   * Get current iteration count
   */
  getIterationCount(): number {
    return this.iterationCount;
  }

  /**
   * Get elapsed time in milliseconds
   */
  getElapsedTime(): number {
    return Date.now() - this.startTime;
  }
}
