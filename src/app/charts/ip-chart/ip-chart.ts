import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, input, viewChild,
} from '@angular/core';
import { TopIp } from '../../core/models';
import { ChartService } from '../../core/services/chart';
import { EChartsRenderer } from '../../core/utils/echarts-renderer.util';

/** Horizontal bar chart of the most active source IP addresses. */
@Component({
  selector: 'app-ip-chart',
  imports: [],
  templateUrl: './ip-chart.html',
  styleUrl: './ip-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IpChart implements AfterViewInit, OnDestroy {
  readonly topIps = input.required<TopIp[]>();

  private readonly chartElement = viewChild.required<ElementRef<HTMLDivElement>>('chartEl');
  private renderer: EChartsRenderer | null = null;

  constructor(private readonly chartService: ChartService) {
    effect(() => {
      const ips = this.topIps();
      if (this.renderer) {
        this.renderer.render(this.chartService.buildTopIpsBarChart(ips));
      }
    });
  }

  ngAfterViewInit(): void {
    this.renderer = new EChartsRenderer(this.chartElement().nativeElement);
    this.renderer.render(this.chartService.buildTopIpsBarChart(this.topIps()));
  }

  ngOnDestroy(): void {
    this.renderer?.dispose();
  }
}
