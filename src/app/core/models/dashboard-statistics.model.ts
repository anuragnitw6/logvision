import { HttpMethod } from './log-entry.model';

/**
 * Aggregate statistics computed once per uploaded log file by
 * AnalyticsService. Every stat card, chart, and the report page reads from
 * this single object rather than recomputing values independently.
 */
export interface DashboardStatistics {
  readonly totalRequests: number;
  readonly uniqueVisitors: number;
  readonly notFoundCount: number;
  readonly serverErrorCount: number;
  readonly totalBandwidthBytes: number;
  readonly averageResponseSizeBytes: number;
  readonly peakHour: string;
  readonly largestResponseBytes: number;
  readonly mostVisitedUrl: string;
  readonly mostCommonMethod: HttpMethod;
  readonly requestsPerMinute: number;
  readonly requestsPerHour: number;
}
