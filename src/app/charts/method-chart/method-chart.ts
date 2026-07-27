import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, input, viewChild,
} from '@angular/core';
import { MethodCount } from '../../core/models';
import { ChartService } from '../../core/services/chart';
import { EChartsRenderer } from '../../core/utils/echarts-renderer.util';

/** Bar chart of HTTP method distribution (GET, POST, ...). */
@Component({
  selector: 'app-method-chart',
  imports: [],
  templateUrl: './method-chart.html',
  styleUrl: './method-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MethodChart implements AfterViewInit, OnDestroy {
  readonly methodCounts = input.required<MethodCount[]>();

  private readonly chartElement = viewChild.required<ElementRef<HTMLDivElement>>('chartEl');
  private renderer: EChartsRenderer | null = null;

  constructor(private readonly chartService: ChartService) {
    effect(() => {
      const counts = this.methodCounts();
      if (this.renderer) {
        this.renderer.render(this.chartService.buildMethodBarChart(counts));
      }
    });
  }

  ngAfterViewInit(): void {
    this.renderer = new EChartsRenderer(this.chartElement().nativeElement);
    this.renderer.render(this.chartService.buildMethodBarChart(this.methodCounts()));
  }

  ngOnDestroy(): void {
    this.renderer?.dispose();
  }
}
