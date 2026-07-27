import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  viewChild,
} from '@angular/core';
import { TrafficPoint } from '../../core/models';
import { ChartService } from '../../core/services/chart';
import { EChartsRenderer } from '../../core/utils/echarts-renderer.util';

/** Line chart of request volume over time (by hour or by day). */
@Component({
  selector: 'app-traffic-chart',
  imports: [],
  templateUrl: './traffic-chart.html',
  styleUrl: './traffic-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrafficChart implements AfterViewInit, OnDestroy {
  readonly points = input.required<TrafficPoint[]>();
  readonly title = input<string>('Traffic Over Time');

  private readonly chartElement = viewChild.required<ElementRef<HTMLDivElement>>('chartEl');
  private renderer: EChartsRenderer | null = null;

  constructor(private readonly chartService: ChartService) {
    // Re-render whenever the input data (or title) changes, after the view exists.
    effect(() => {
      const points = this.points();
      const title = this.title();
      if (this.renderer) {
        this.renderer.render(this.chartService.buildTrafficLineChart(points, title));
      }
    });
  }

  ngAfterViewInit(): void {
    this.renderer = new EChartsRenderer(this.chartElement().nativeElement);
    this.renderer.render(this.chartService.buildTrafficLineChart(this.points(), this.title()));
  }

  ngOnDestroy(): void {
    this.renderer?.dispose();
  }
}
