import { Injectable } from '@angular/core';
import {
  DashboardStatistics,
  HttpMethod,
  LogEntry,
  MethodCount,
  StatusCount,
  TopIp,
  TopUrl,
  TrafficPoint,
} from '../models';

/**
 * Pure, deterministic aggregation over parsed LogEntry[].
 *
 * Every method here is a plain reducer (counts, sums, groupBy, max/min) —
 * no prediction, no model, no randomness. Given the same input array,
 * every method always returns the same output, which keeps analytics
 * fully testable and instant even on large files.
 */
@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  computeStatistics(entries: readonly LogEntry[]): DashboardStatistics {
    if (entries.length === 0) {
      return this.emptyStatistics();
    }

    const uniqueIps = new Set(entries.map((entry) => entry.ipAddress));
    const notFoundCount = entries.filter((entry) => entry.statusCode === 404).length;
    const serverErrorCount = entries.filter((entry) => entry.statusCode >= 500).length;
    const totalBandwidthBytes = entries.reduce((sum, entry) => sum + entry.responseSize, 0);
    const largestResponseBytes = entries.reduce(
      (max, entry) => (entry.responseSize > max ? entry.responseSize : max),
      0,
    );

    const { earliest, latest } = this.findTimeBounds(entries);
    const durationMinutes = Math.max(1, (latest.getTime() - earliest.getTime()) / 60_000);

    return {
      totalRequests: entries.length,
      uniqueVisitors: uniqueIps.size,
      notFoundCount,
      serverErrorCount,
      totalBandwidthBytes,
      averageResponseSizeBytes: Math.round(totalBandwidthBytes / entries.length),
      peakHour: this.findPeakHour(entries),
      largestResponseBytes,
      mostVisitedUrl: this.findMostVisitedUrl(entries),
      mostCommonMethod: this.findMostCommonMethod(entries),
      requestsPerMinute: Math.round((entries.length / durationMinutes) * 100) / 100,
      requestsPerHour: Math.round((entries.length / (durationMinutes / 60)) * 100) / 100,
    };
  }

  computeStatusCounts(entries: readonly LogEntry[]): StatusCount[] {
    const counts = new Map<number, number>();
    for (const entry of entries) {
      counts.set(entry.statusCode, (counts.get(entry.statusCode) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([statusCode, count]) => ({ statusCode, count }))
      .sort((a, b) => a.statusCode - b.statusCode);
  }

  computeMethodCounts(entries: readonly LogEntry[]): MethodCount[] {
    const counts = new Map<HttpMethod, number>();
    for (const entry of entries) {
      counts.set(entry.method, (counts.get(entry.method) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([method, count]) => ({ method, count }))
      .sort((a, b) => b.count - a.count);
  }

  computeTrafficByHour(entries: readonly LogEntry[]): TrafficPoint[] {
    return this.groupTrafficBy(
      entries,
      (date) => {
        const bucket = new Date(date);
        bucket.setMinutes(0, 0, 0);
        return bucket;
      },
      (date) => `${date.getHours().toString().padStart(2, '0')}:00`,
    );
  }

  computeTrafficByDay(entries: readonly LogEntry[]): TrafficPoint[] {
    return this.groupTrafficBy(
      entries,
      (date) => {
        const bucket = new Date(date);
        bucket.setHours(0, 0, 0, 0);
        return bucket;
      },
      (date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    );
  }

  computeTopUrls(entries: readonly LogEntry[], limit = 10): TopUrl[] {
    const byUrl = new Map<string, { requestCount: number; totalBandwidth: number }>();
    for (const entry of entries) {
      const existing = byUrl.get(entry.url) ?? { requestCount: 0, totalBandwidth: 0 };
      existing.requestCount += 1;
      existing.totalBandwidth += entry.responseSize;
      byUrl.set(entry.url, existing);
    }
    return Array.from(byUrl.entries())
      .map(([url, stats]) => ({ url, ...stats }))
      .sort((a, b) => b.requestCount - a.requestCount)
      .slice(0, limit);
  }

  computeTopIps(entries: readonly LogEntry[], limit = 10): TopIp[] {
    const byIp = new Map<string, number>();
    for (const entry of entries) {
      byIp.set(entry.ipAddress, (byIp.get(entry.ipAddress) ?? 0) + 1);
    }
    return Array.from(byIp.entries())
      .map(([ipAddress, requestCount]) => ({ ipAddress, requestCount }))
      .sort((a, b) => b.requestCount - a.requestCount)
      .slice(0, limit);
  }

  /** Buckets response sizes into human-readable size ranges for the distribution chart. */
  computeResponseSizeDistribution(entries: readonly LogEntry[]): StatusCount[] {
    const buckets = [
      { max: 1_024, label: 0 },
      { max: 10_240, label: 1 },
      { max: 102_400, label: 2 },
      { max: 1_048_576, label: 3 },
      { max: Infinity, label: 4 },
    ];
    const counts = new Map<number, number>();
    for (const entry of entries) {
      const bucket = buckets.find((candidate) => entry.responseSize <= candidate.max)!;
      counts.set(bucket.label, (counts.get(bucket.label) ?? 0) + 1);
    }
    return buckets.map((bucket) => ({
      statusCode: bucket.label,
      count: counts.get(bucket.label) ?? 0,
    }));
  }

  private groupTrafficBy(
    entries: readonly LogEntry[],
    bucketOf: (date: Date) => Date,
    labelOf: (date: Date) => string,
  ): TrafficPoint[] {
    const buckets = new Map<number, { timestamp: Date; count: number }>();
    for (const entry of entries) {
      const bucketDate = bucketOf(entry.timestamp);
      const key = bucketDate.getTime();
      const existing = buckets.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        buckets.set(key, { timestamp: bucketDate, count: 1 });
      }
    }
    return Array.from(buckets.values())
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
      .map((bucket) => ({
        label: labelOf(bucket.timestamp),
        timestamp: bucket.timestamp,
        requestCount: bucket.count,
      }));
  }

  private findTimeBounds(entries: readonly LogEntry[]): { earliest: Date; latest: Date } {
    let earliest = entries[0].timestamp;
    let latest = entries[0].timestamp;
    for (const entry of entries) {
      if (entry.timestamp < earliest) earliest = entry.timestamp;
      if (entry.timestamp > latest) latest = entry.timestamp;
    }
    return { earliest, latest };
  }

  private findPeakHour(entries: readonly LogEntry[]): string {
    const hourly = this.computeTrafficByHour(entries);
    const peak = hourly.reduce(
      (max, point) => (point.requestCount > max.requestCount ? point : max),
      hourly[0],
    );
    return peak.label;
  }

  private findMostVisitedUrl(entries: readonly LogEntry[]): string {
    return this.computeTopUrls(entries, 1)[0]?.url ?? 'N/A';
  }

  private findMostCommonMethod(entries: readonly LogEntry[]): HttpMethod {
    return this.computeMethodCounts(entries)[0]?.method ?? 'UNKNOWN';
  }

  private emptyStatistics(): DashboardStatistics {
    return {
      totalRequests: 0,
      uniqueVisitors: 0,
      notFoundCount: 0,
      serverErrorCount: 0,
      totalBandwidthBytes: 0,
      averageResponseSizeBytes: 0,
      peakHour: 'N/A',
      largestResponseBytes: 0,
      mostVisitedUrl: 'N/A',
      mostCommonMethod: 'UNKNOWN',
      requestsPerMinute: 0,
      requestsPerHour: 0,
    };
  }
}
