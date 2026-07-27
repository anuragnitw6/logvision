import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FileUploadService } from '../../../core/services/file-upload';
import { ExcelImportService } from '../../../core/services/excel-import';
import { ParserFactory } from '../../../core/services/parser-factory';
import { LogProcessorWorkerService } from '../../../core/services/log-processor-worker';
import { LogDataStore } from '../../../core/services/log-data-store';
import { UiButton } from '../../../shared/ui/button/button';
import { UiCard } from '../../../shared/ui/card/card';
import { UiBadge } from '../../../shared/ui/badge/badge';

type SourceKind = 'log' | 'csv' | 'excel';

/** Local UI state describing the file currently staged for analysis. */
interface StagedFile {
  readonly file: File;
  readonly displaySize: string;
  readonly sourceKind: SourceKind;
}

@Component({
  selector: 'app-upload-page',
  imports: [UiButton, UiCard, UiBadge],
  templateUrl: './upload-page.html',
  styleUrl: './upload-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadPage {
  readonly isDragging = signal(false);
  readonly isAnalyzing = signal(false);
  readonly progressMessage = signal<string>('');
  readonly stagedFile = signal<StagedFile | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly supportedFormats: readonly string[];

  constructor(
    private readonly fileUploadService: FileUploadService,
    private readonly excelImportService: ExcelImportService,
    private readonly parserFactory: ParserFactory,
    private readonly workerService: LogProcessorWorkerService,
    private readonly logDataStore: LogDataStore,
    private readonly router: Router,
  ) {
    this.supportedFormats = [...this.parserFactory.getSupportedFormats(), 'Excel Workbook (.xlsx/.xls)'];
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(): void {
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.stageFile(file);
    }
  }

  onBrowseSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.stageFile(file);
    }
    input.value = ''; // allow re-selecting the same file later
  }

  clearStagedFile(): void {
    this.stagedFile.set(null);
    this.errorMessage.set(null);
  }

  private stageFile(file: File): void {
    this.errorMessage.set(null);
    const sourceKind = this.detectSourceKind(file);

    if (sourceKind === null) {
      this.errorMessage.set('Unsupported file type. Please upload a .log, .txt, .csv, .xlsx, or .xls file.');
      return;
    }

    this.stagedFile.set({
      file,
      displaySize: this.fileUploadService.formatFileSize(file.size),
      sourceKind,
    });
  }

  private detectSourceKind(file: File): SourceKind | null {
    const name = file.name.toLowerCase();
    if (name.endsWith('.xlsx') || name.endsWith('.xls')) return 'excel';
    if (name.endsWith('.csv')) return 'csv';
    if (name.endsWith('.log') || name.endsWith('.txt')) return 'log';
    return null;
  }

  async analyze(): Promise<void> {
    const staged = this.stagedFile();
    if (!staged) {
      return;
    }

    this.isAnalyzing.set(true);
    this.errorMessage.set(null);

    try {
      this.progressMessage.set('Reading file...');
      const lines =
        staged.sourceKind === 'excel'
          ? await this.excelImportService.convertToCsvLines(staged.file)
          : (await this.fileUploadService.readFile(staged.file)).lines;

      this.progressMessage.set('Parsing & computing analytics...');
      const result = await this.workerService.process(staged.file.name, staged.file.size, lines);

      this.logDataStore.setProcessedResult(result);
      await this.router.navigate(['/dashboard']);
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Unable to detect or parse this file.',
      );
    } finally {
      this.isAnalyzing.set(false);
      this.progressMessage.set('');
    }
  }
}
