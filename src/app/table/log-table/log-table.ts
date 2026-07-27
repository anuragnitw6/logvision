import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpMethod, LogEntry } from '../../core/models';
import { ExportService } from '../../core/services/export';

const DISPLAYED_COLUMNS = [
  'timestamp', 'ipAddress', 'method', 'url', 'statusCode', 'responseSize',
] as const;

/**
 * Full-featured Material table over LogEntry[]: search, status filter,
 * method filter, sorting, pagination, and "export currently filtered
 * rows" — all computed client-side with Signals, no server round trip.
 */
@Component({
  selector: 'app-log-table',
  imports: [
    MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, FormsModule,
    DatePipe, DecimalPipe,
  ],
  templateUrl: './log-table.html',
  styleUrl: './log-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogTable {
  readonly entries = input.required<readonly LogEntry[]>();

  readonly displayedColumns = DISPLAYED_COLUMNS;
  readonly searchTerm = signal('');
  private readonly debouncedSearchTerm = signal('');
  private searchDebounceHandle: ReturnType<typeof setTimeout> | null = null;
  readonly statusFilter = signal<string>('all');
  readonly methodFilter = signal<HttpMethod | 'all'>('all');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly sortState = signal<Sort>({ active: 'timestamp', direction: 'desc' });

  readonly availableMethods = computed<readonly HttpMethod[]>(() => {
    const methods = new Set(this.entries().map((entry) => entry.method));
    return Array.from(methods).sort();
  });

  readonly availableStatusCodes = computed<readonly number[]>(() => {
    const codes = new Set(this.entries().map((entry) => entry.statusCode));
    return Array.from(codes).sort((a, b) => a - b);
  });

  private readonly filteredEntries = computed<LogEntry[]>(() => {
    const term = this.debouncedSearchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    const method = this.methodFilter();

    return this.entries().filter((entry) => {
      const matchesSearch =
        term.length === 0 ||
        entry.url.toLowerCase().includes(term) ||
        entry.ipAddress.toLowerCase().includes(term);
      const matchesStatus = status === 'all' || entry.statusCode === Number(status);
      const matchesMethod = method === 'all' || entry.method === method;
      return matchesSearch && matchesStatus && matchesMethod;
    });
  });

  private readonly sortedEntries = computed<LogEntry[]>(() => {
    const sort = this.sortState();
    const filtered = [...this.filteredEntries()];
    if (!sort.active || sort.direction === '') {
      return filtered;
    }

    const direction = sort.direction === 'asc' ? 1 : -1;
    return filtered.sort((a, b) => {
      const columnA = this.sortableValue(a, sort.active);
      const columnB = this.sortableValue(b, sort.active);
      return columnA < columnB ? -direction : columnA > columnB ? direction : 0;
    });
  });

  readonly totalFilteredCount = computed(() => this.filteredEntries().length);

  readonly pagedEntries = computed<LogEntry[]>(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.sortedEntries().slice(start, start + this.pageSize());
  });

  constructor(private readonly exportService: ExportService) {}

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    if (this.searchDebounceHandle) {
      clearTimeout(this.searchDebounceHandle);
    }
    this.searchDebounceHandle = setTimeout(() => {
      this.debouncedSearchTerm.set(value);
      this.pageIndex.set(0);
    }, 300);
  }

  onStatusFilterChange(value: string): void {
    this.statusFilter.set(value);
    this.pageIndex.set(0);
  }

  onMethodFilterChange(value: HttpMethod | 'all'): void {
    this.methodFilter.set(value);
    this.pageIndex.set(0);
  }

  onSortChange(sort: Sort): void {
    this.sortState.set(sort);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  exportCurrentView(): void {
    this.exportService.exportEntriesToCsv(this.sortedEntries(), 'logvision-filtered-export.csv');
  }

  private sortableValue(entry: LogEntry, column: string): string | number {
    switch (column) {
      case 'timestamp':
        return entry.timestamp.getTime();
      case 'ipAddress':
        return entry.ipAddress;
      case 'method':
        return entry.method;
      case 'url':
        return entry.url;
      case 'statusCode':
        return entry.statusCode;
      case 'responseSize':
        return entry.responseSize;
      default:
        return '';
    }
  }
}
