import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LogDataStore } from '../../../core/services/log-data-store';
import { StatCard } from '../../../shared/components/stat-card/stat-card';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { TrafficChart } from '../../../charts/traffic-chart/traffic-chart';
import { StatusChart } from '../../../charts/status-chart/status-chart';
import { formatBytes } from '../../../core/utils/format.util';

/** A single stat card's display configuration, derived from DashboardStatistics. */
interface StatCardConfig {
  readonly label: string;
  readonly value: string;
  readonly icon: string;
  readonly tone: 'default' | 'success' | 'warning' | 'error';
}

@Component({
  selector: 'app-dashboard-page',
  imports: [StatCard, EmptyState, TrafficChart, StatusChart],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private readonly logDataStore = inject(LogDataStore);

  readonly hasData = this.logDataStore.hasData;
  readonly uploadResult = this.logDataStore.uploadResult;
  readonly trafficByHour = this.logDataStore.trafficByHour;
  readonly statusCounts = this.logDataStore.statusCounts;

  readonly statCards = computed<StatCardConfig[]>(() => {
    const stats = this.logDataStore.statistics();
    if (!stats) {
      return [];
    }
    return [
      { label: 'Total Requests', value: stats.totalRequests.toLocaleString(), icon: 'receipt_long', tone: 'default' },
      { label: 'Unique Visitors', value: stats.uniqueVisitors.toLocaleString(), icon: 'group', tone: 'default' },
      { label: '404 Errors', value: stats.notFoundCount.toLocaleString(), icon: 'search_off', tone: 'warning' },
      { label: '500 Errors', value: stats.serverErrorCount.toLocaleString(), icon: 'report', tone: 'error' },
      { label: 'Bandwidth', value: formatBytes(stats.totalBandwidthBytes), icon: 'swap_vert', tone: 'default' },
      { label: 'Avg Response Size', value: formatBytes(stats.averageResponseSizeBytes), icon: 'straighten', tone: 'default' },
      { label: 'Peak Hour', value: stats.peakHour, icon: 'schedule', tone: 'success' },
      { label: 'Largest Response', value: formatBytes(stats.largestResponseBytes), icon: 'expand', tone: 'default' },
    ];
  });
}
