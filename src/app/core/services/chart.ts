import { Injectable } from '@angular/core';
import type { EChartsOption } from 'echarts';
import { MethodCount, StatusCount, TopIp, TopUrl, TrafficPoint } from '../models';

const PRIMARY = '#2563EB';
const ACCENT = '#14B8A6';
const PALETTE = ['#2563EB', '#14B8A6', '#F59E0B', '#DC2626', '#8B5CF6', '#0EA5E9', '#64748B'];

const RESPONSE_SIZE_BUCKET_LABELS = ['< 1 KB', '1–10 KB', '10–100 KB', '100 KB–1 MB', '> 1 MB'];

/**
 * Builds Apache-ECharts option objects from analytics data.
 *
 * Chart *components* never construct EChartsOption themselves — they only
 * pass data in and hand the returned option straight to echarts.init().
 * This keeps every chart visually consistent (same palette, same tooltip
 * style) and means the color scheme lives in exactly one place.
 */
@Injectable({
  providedIn: 'root',
})
export class ChartService {
  buildTrafficLineChart(points: readonly TrafficPoint[], title: string): EChartsOption {
    return {
      title: { text: title, textStyle: { fontSize: 14, fontWeight: 600 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 48, right: 24, top: 48, bottom: 32 },
      xAxis: { type: 'category', data: points.map((point) => point.label), boundaryGap: false },
      yAxis: { type: 'value' },
      series: [
        {
          name: 'Requests',
          type: 'line',
          smooth: true,
          areaStyle: { color: `${PRIMARY}22` },
          lineStyle: { color: PRIMARY, width: 2 },
          itemStyle: { color: PRIMARY },
          data: points.map((point) => point.requestCount),
        },
      ],
    };
  }

  buildStatusDonutChart(statusCounts: readonly StatusCount[]): EChartsOption {
    const total = statusCounts.reduce((sum, status) => sum + status.count, 0);

    return {
      title: { text: 'Status Code Distribution', top: 8, left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
      tooltip: {
        trigger: 'item',
        formatter: (params) => {
          const { name, value } = params as { name: string; value: number };
          const percentage = total === 0 ? '0.0' : ((value / total) * 100).toFixed(1);
          return `Status ${name}: ${value.toLocaleString()} (${percentage}%)`;
        },
      },
      // Many small status-code slices packed close together makes outside
      // labels + label-lines overlap and become unreadable (as seen at
      // scale). The legend below already identifies every slice by color,
      // and the tooltip gives exact counts on hover, so the pie itself
      // carries no labels.
      legend: {
        bottom: 0,
        type: 'scroll',
        itemWidth: 12,
        itemHeight: 12,
        textStyle: { fontSize: 11 },
        pageIconSize: 10,
      },
      color: PALETTE,
      series: [
        {
          type: 'pie',
          radius: ['42%', '62%'],
          center: ['50%', '48%'],
          avoidLabelOverlap: true,
          label: { show: false },
          labelLine: { show: false },
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          data: statusCounts.map((status) => ({
            name: String(status.statusCode),
            value: status.count,
          })),
        },
      ],
    };
  }

  buildMethodBarChart(methodCounts: readonly MethodCount[]): EChartsOption {
    return {
      title: { text: 'HTTP Method Distribution', textStyle: { fontSize: 14, fontWeight: 600 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 64, right: 24, top: 48, bottom: 32 },
      xAxis: { type: 'category', data: methodCounts.map((method) => method.method) },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          barWidth: '50%',
          itemStyle: { color: ACCENT, borderRadius: [6, 6, 0, 0] },
          data: methodCounts.map((method) => method.count),
        },
      ],
    };
  }

  buildTopUrlsBarChart(topUrls: readonly TopUrl[]): EChartsOption {
    const reversed = [...topUrls].reverse(); // horizontal bars read top-to-bottom as highest-first
    return {
      title: { text: 'Top URLs', textStyle: { fontSize: 14, fontWeight: 600 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 160, right: 24, top: 48, bottom: 32 },
      xAxis: { type: 'value' },
      yAxis: {
        type: 'category',
        data: reversed.map((url) => this.truncate(url.url, 28)),
      },
      series: [
        {
          type: 'bar',
          itemStyle: { color: PRIMARY, borderRadius: [0, 6, 6, 0] },
          data: reversed.map((url) => url.requestCount),
        },
      ],
    };
  }

  buildTopIpsBarChart(topIps: readonly TopIp[]): EChartsOption {
    const reversed = [...topIps].reverse();
    return {
      title: { text: 'Top IP Addresses', textStyle: { fontSize: 14, fontWeight: 600 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 120, right: 24, top: 48, bottom: 32 },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: reversed.map((ip) => ip.ipAddress) },
      series: [
        {
          type: 'bar',
          itemStyle: { color: ACCENT, borderRadius: [0, 6, 6, 0] },
          data: reversed.map((ip) => ip.requestCount),
        },
      ],
    };
  }

  buildResponseSizeDistributionChart(buckets: readonly StatusCount[]): EChartsOption {
    return {
      title: { text: 'Response Size Distribution', textStyle: { fontSize: 14, fontWeight: 600 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 56, right: 24, top: 48, bottom: 32 },
      xAxis: { type: 'category', data: RESPONSE_SIZE_BUCKET_LABELS },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          barWidth: '55%',
          itemStyle: { color: '#8B5CF6', borderRadius: [6, 6, 0, 0] },
          data: buckets.map((bucket) => bucket.count),
        },
      ],
    };
  }

  private truncate(value: string, maxLength: number): string {
    return value.length <= maxLength ? value : `${value.slice(0, maxLength - 1)}…`;
  }
}
