import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, effect, input, viewChild,
} from '@angular/core';
import { TopUrl } from '../../core/models';
import { ChartService } from '../../core/services/chart';
import { EChartsRenderer } from '../../core/utils/echarts-renderer.util';

/** Horizontal bar chart of the most-requested URLs. */
@Component({
  selector: 'app-url-chart',
  imports: [],
  templateUrl: './url-chart.html',
  styleUrl: './url-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UrlChart implements AfterViewInit, OnDestroy {
  readonly topUrls = input.required<TopUrl[]>();

  private readonly chartElement = viewChild.required<ElementRef<HTMLDivElement>>('chartEl');
  private renderer: EChartsRenderer | null = null;

  constructor(private readonly chartService: ChartService) {
    effect(() => {
      const urls = this.topUrls();
      if (this.renderer) {
        this.renderer.render(this.chartService.buildTopUrlsBarChart(urls));
      }
    });
  }

  ngAfterViewInit(): void {
    this.renderer = new EChartsRenderer(this.chartElement().nativeElement);
    this.renderer.render(this.chartService.buildTopUrlsBarChart(this.topUrls()));
  }

  ngOnDestroy(): void {
    this.renderer?.dispose();
  }
}
