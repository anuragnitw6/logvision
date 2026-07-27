import { computed, Injectable, Signal, signal } from '@angular/core';
import {
  DashboardStatistics,
  LogParseError,
  MethodCount,
  StatusCount,
  TopIp,
  TopUrl,
  TrafficPoint,
  UploadResult,
} from '../models';
import { LogProcessorResponse } from '../workers/log-processor.worker';

/**
 * Single source of truth for "the currently analyzed log file", shared
 * across the lazy-loaded Upload -> Dashboard -> Analytics -> Logs -> Reports
 * routes.
 *
 * All heavy computation (parsing + every analytics aggregation) now runs
 * once inside the Web Worker (see log-processor.worker.ts) and is stored
 * here as plain signals via setProcessedResult(). No page recomputes
 * anything from raw entries on the main thread — every page just reads
 * an already-computed signal, which is what keeps navigation between
 * Dashboard/Analytics/Logs/Reports instant even at millions of rows.
 */
@Injectable({
  providedIn: 'root',
})
export class LogDataStore {
  private readonly uploadResultSignal = signal<UploadResult | null>(null);
  private readonly statisticsSignal = signal<DashboardStatistics | null>(null);
  private readonly statusCountsSignal = signal<StatusCount[]>([]);
  private readonly methodCountsSignal = signal<MethodCount[]>([]);
  private readonly trafficByHourSignal = signal<TrafficPoint[]>([]);
  private readonly trafficByDaySignal = signal<TrafficPoint[]>([]);
  private readonly topUrlsSignal = signal<TopUrl[]>([]);
  private readonly topIpsSignal = signal<TopIp[]>([]);
  private readonly responseSizeDistributionSignal = signal<StatusCount[]>([]);

  readonly uploadResult: Signal<UploadResult | null> = this.uploadResultSignal.asReadonly();
  readonly hasData: Signal<boolean> = computed(() => this.uploadResultSignal() !== null);
  readonly statistics: Signal<DashboardStatistics | null> = this.statisticsSignal.asReadonly();
  readonly statusCounts: Signal<StatusCount[]> = this.statusCountsSignal.asReadonly();
  readonly methodCounts: Signal<MethodCount[]> = this.methodCountsSignal.asReadonly();
  readonly trafficByHour: Signal<TrafficPoint[]> = this.trafficByHourSignal.asReadonly();
  readonly trafficByDay: Signal<TrafficPoint[]> = this.trafficByDaySignal.asReadonly();
  readonly topUrls: Signal<TopUrl[]> = this.topUrlsSignal.asReadonly();
  readonly topIps: Signal<TopIp[]> = this.topIpsSignal.asReadonly();
  readonly responseSizeDistribution: Signal<StatusCount[]> = this.responseSizeDistributionSignal.asReadonly();
  readonly parseErrors: Signal<readonly LogParseError[]> = computed(
    () => this.uploadResultSignal()?.errors ?? [],
  );

  /** Called once by UploadPage after the worker finishes processing a file. */
  setProcessedResult(result: LogProcessorResponse): void {
    this.uploadResultSignal.set(result.uploadResult);
    this.statisticsSignal.set(result.statistics);
    this.statusCountsSignal.set(result.statusCounts);
    this.methodCountsSignal.set(result.methodCounts);
    this.trafficByHourSignal.set(result.trafficByHour);
    this.trafficByDaySignal.set(result.trafficByDay);
    this.topUrlsSignal.set(result.topUrls);
    this.topIpsSignal.set(result.topIps);
    this.responseSizeDistributionSignal.set(result.responseSizeDistribution);
  }

  clear(): void {
    this.uploadResultSignal.set(null);
    this.statisticsSignal.set(null);
    this.statusCountsSignal.set([]);
    this.methodCountsSignal.set([]);
    this.trafficByHourSignal.set([]);
    this.trafficByDaySignal.set([]);
    this.topUrlsSignal.set([]);
    this.topIpsSignal.set([]);
    this.responseSizeDistributionSignal.set([]);
  }
}
