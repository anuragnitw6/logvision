import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, inject, viewChild,
} from '@angular/core';
import { LogDataStore } from '../../../core/services/log-data-store';
import { ChartService } from '../../../core/services/chart';
import { EChartsRenderer } from '../../../core/utils/echarts-renderer.util';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { TrafficChart } from '../../../charts/traffic-chart/traffic-chart';
import { StatusChart } from '../../../charts/status-chart/status-chart';
import { MethodChart } from '../../../charts/method-chart/method-chart';
import { UrlChart } from '../../../charts/url-chart/url-chart';
import { IpChart } from '../../../charts/ip-chart/ip-chart';

@Component({
  selector: 'app-analytics-page',
  imports: [EmptyState, TrafficChart, StatusChart, MethodChart, UrlChart, IpChart],
  templateUrl: './analytics-page.html',
  styleUrl: './analytics-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsPage implements AfterViewInit, OnDestroy {
  private readonly logDataStore = inject(LogDataStore);
  private readonly chartService = inject(ChartService);

  readonly hasData = this.logDataStore.hasData;
  readonly trafficByHour = this.logDataStore.trafficByHour;
  readonly trafficByDay = this.logDataStore.trafficByDay;
  readonly statusCounts = this.logDataStore.statusCounts;
  readonly methodCounts = this.logDataStore.methodCounts;
  readonly topUrls = this.logDataStore.topUrls;
  readonly topIps = this.logDataStore.topIps;
  readonly responseSizeDistribution = this.logDataStore.responseSizeDistribution;

  // Response Size Distribution has no dedicated chart component in the
  // architecture (charts/ only lists traffic/status/method/url/ip), so it
  // is rendered inline here directly via ChartService + EChartsRenderer.
  private readonly responseSizeChartElement =
    viewChild<ElementRef<HTMLDivElement>>('responseSizeChartEl');
  private responseSizeRenderer: EChartsRenderer | null = null;

  constructor() {
    effect(() => {
      const buckets = this.responseSizeDistribution();
      if (this.responseSizeRenderer) {
        this.responseSizeRenderer.render(this.chartService.buildResponseSizeDistributionChart(buckets));
      }
    });
  }

  ngAfterViewInit(): void {
    const element = this.responseSizeChartElement();
    if (element) {
      this.responseSizeRenderer = new EChartsRenderer(element.nativeElement);
      this.responseSizeRenderer.render(
        this.chartService.buildResponseSizeDistributionChart(this.responseSizeDistribution()),
      );
    }
  }

  ngOnDestroy(): void {
    this.responseSizeRenderer?.dispose();
  }
}
