import * as echarts from 'echarts';
import type { ECharts, EChartsOption } from 'echarts';

/**
 * Thin wrapper around echarts.init/setOption/dispose so every chart
 * component (traffic, status, method, url, ip) shares identical
 * lifecycle handling instead of five copies of the same boilerplate.
 */
export class EChartsRenderer {
  private instance: ECharts | null = null;
  private readonly resizeHandler = () => this.instance?.resize();

  constructor(private readonly container: HTMLElement) {
    window.addEventListener('resize', this.resizeHandler);
  }

  render(option: EChartsOption): void {
    if (!this.instance) {
      this.instance = echarts.init(this.container);
    }
    this.instance.setOption(option, true);
  }

  dispose(): void {
    window.removeEventListener('resize', this.resizeHandler);
    this.instance?.dispose();
    this.instance = null;
  }
}
