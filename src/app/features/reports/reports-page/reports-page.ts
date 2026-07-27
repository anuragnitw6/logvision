import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LogDataStore } from '../../../core/services/log-data-store';
import { ExportService } from '../../../core/services/export';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { TrafficChart } from '../../../charts/traffic-chart/traffic-chart';
import { StatusChart } from '../../../charts/status-chart/status-chart';
import { UiButton } from '../../../shared/ui/button/button';
import { formatBytes } from '../../../core/utils/format.util';

@Component({
  selector: 'app-reports-page',
  imports: [EmptyState, TrafficChart, StatusChart, UiButton],
  templateUrl: './reports-page.html',
  styleUrl: './reports-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsPage {
  private readonly logDataStore = inject(LogDataStore);
  private readonly exportService = inject(ExportService);

  readonly hasData = this.logDataStore.hasData;
  readonly uploadResult = this.logDataStore.uploadResult;
  readonly statistics = this.logDataStore.statistics;
  readonly trafficByHour = this.logDataStore.trafficByHour;
  readonly statusCounts = this.logDataStore.statusCounts;
  readonly formatBytes = formatBytes;

  downloadCsv(): void {
    const result = this.logDataStore.uploadResult();
    if (result) {
      this.exportService.exportEntriesToCsv(result.entries, `${this.baseFileName(result.fileName)}-export.csv`);
    }
  }

  downloadPdf(): void {
    const stats = this.logDataStore.statistics();
    const result = this.logDataStore.uploadResult();
    if (stats && result) {
      this.exportService.exportReportToPdf(
        stats,
        `${this.baseFileName(result.fileName)}-report.pdf`,
        result.fileName,
      );
    }
  }

  private baseFileName(fileName: string): string {
    return fileName.replace(/\.[^/.]+$/, '') || 'logvision';
  }
}
