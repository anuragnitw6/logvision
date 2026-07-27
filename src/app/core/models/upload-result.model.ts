import { LogEntry, LogParseError } from './log-entry.model';

/**
 * Result of reading + parsing an uploaded log file. Returned by the
 * upload pipeline before analytics are computed.
 */
export interface UploadResult {
  readonly fileName: string;
  readonly fileSizeBytes: number;
  readonly totalLines: number;
  readonly entries: readonly LogEntry[];
  readonly errors: readonly LogParseError[];
  readonly detectedFormat: string;
}
