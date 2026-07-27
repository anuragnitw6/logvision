import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, input, viewChild,
} from '@angular/core';
import { StatusCount } from '../../core/models';
import { ChartService } from '../../core/services/chart';
import { EChartsRenderer } from '../../core/utils/echarts-renderer.util';

/** Donut chart of HTTP status code distribution. */
@Component({
  selector: 'app-status-chart',
  imports: [],
  templateUrl: './status-chart.html',
  styleUrl: './status-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusChart implements AfterViewInit, OnDestroy {
  readonly statusCounts = input.required<StatusCount[]>();

  private readonly chartElement = viewChild.required<ElementRef<HTMLDivElement>>('chartEl');
  private renderer: EChartsRenderer | null = null;

  constructor(private readonly chartService: ChartService) {
    effect(() => {
      const counts = this.statusCounts();
      if (this.renderer) {
        this.renderer.render(this.chartService.buildStatusDonutChart(counts));
      }
    });
  }

  ngAfterViewInit(): void {
    this.renderer = new EChartsRenderer(this.chartElement().nativeElement);
    this.renderer.render(this.chartService.buildStatusDonutChart(this.statusCounts()));
  }

  ngOnDestroy(): void {
    this.renderer?.dispose();
  }
}
