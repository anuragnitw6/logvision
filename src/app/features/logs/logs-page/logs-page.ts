import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LogDataStore } from '../../../core/services/log-data-store';
import { ExportService } from '../../../core/services/export';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LogTable } from '../../../table/log-table/log-table';
import { UiButton } from '../../../shared/ui/button/button';
import { UiCard } from '../../../shared/ui/card/card';

/** See earlier note: the interactive table is capped so filter/sort stays fast. */
const MAX_DISPLAYED_ROWS = 5000;

@Component({
  selector: 'app-logs-page',
  imports: [EmptyState, LogTable, UiButton, UiCard],
  templateUrl: './logs-page.html',
  styleUrl: './logs-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogsPage {
  private readonly logDataStore = inject(LogDataStore);
  private readonly exportService = inject(ExportService);

  readonly hasData = this.logDataStore.hasData;
  readonly topUrls = this.logDataStore.topUrls;
  readonly totalCount = () => this.logDataStore.uploadResult()?.entries.length ?? 0;
  readonly isCapped = () => this.totalCount() > MAX_DISPLAYED_ROWS;

  readonly displayedEntries = computed(() => {
    const entries = this.logDataStore.uploadResult()?.entries ?? [];
    return entries.length > MAX_DISPLAYED_ROWS ? entries.slice(0, MAX_DISPLAYED_ROWS) : entries;
  });

  downloadFullCsv(): void {
    const result = this.logDataStore.uploadResult();
    if (result) {
      this.exportService.exportEntriesToCsv(result.entries, 'logvision-full-export.csv');
    }
  }
}
