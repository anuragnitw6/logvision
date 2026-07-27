import { LogParser, ParseOutcome } from '../../core/interfaces/log-parser.interface';
import { HttpMethod, LogEntry, LogParseError } from '../../core/models/log-entry.model';

/**
 * Parses structured CSV/Excel-derived log data. Excel files are converted
 * to these same CSV-shaped lines by ExcelImportService before reaching
 * here, so this single parser handles both input types.
 *
 * Expected header row (case-insensitive, order-independent):
 *   ip, timestamp, method, url, protocol, status, size
 *
 * Column aliases are supported (e.g. "ip_address", "statusCode") since
 * exported spreadsheets rarely use exactly one naming convention.
 */
interface ColumnIndexMap {
  ip: number;
  timestamp: number;
  method: number;
  url: number;
  protocol: number;
  status: number;
  size: number;
}

export class CsvLogParser implements LogParser {
  readonly formatName = 'CSV / Excel Log Data';

  private static readonly COLUMN_ALIASES: Record<string, readonly string[]> = {
    ip: ['ip', 'ipaddress', 'ip_address', 'clientip', 'client_ip'],
    timestamp: ['timestamp', 'time', 'date', 'datetime'],
    method: ['method', 'httpmethod', 'http_method'],
    url: ['url', 'path', 'request', 'uri'],
    protocol: ['protocol', 'httpversion', 'http_version'],
    status: ['status', 'statuscode', 'status_code', 'response_status'],
    size: ['size', 'responsesize', 'response_size', 'bytes'],
  };

  private static readonly VALID_METHODS: ReadonlySet<string> = new Set([
    'GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS',
  ]);

  canParse(sampleLine: string): boolean {
    const headerColumns = this.splitCsvLine(sampleLine).map((col) => this.normalizeHeader(col));
    // Requires at minimum an IP-like and a status-like column to claim this format.
    return this.findColumnIndex(headerColumns, 'ip') !== -1
      && this.findColumnIndex(headerColumns, 'status') !== -1;
  }

  parse(lines: readonly string[]): ParseOutcome {
    const entries: LogEntry[] = [];
    const errors: LogParseError[] = [];

    if (lines.length === 0) {
      return { entries, errors };
    }

    const header = this.splitCsvLine(lines[0]).map((col) => this.normalizeHeader(col));
    const columnIndex: ColumnIndexMap = {
      ip: this.findColumnIndex(header, 'ip'),
      timestamp: this.findColumnIndex(header, 'timestamp'),
      method: this.findColumnIndex(header, 'method'),
      url: this.findColumnIndex(header, 'url'),
      protocol: this.findColumnIndex(header, 'protocol'),
      status: this.findColumnIndex(header, 'status'),
      size: this.findColumnIndex(header, 'size'),
    };

    for (let i = 1; i < lines.length; i++) {
      const rawLine = lines[i];
      if (rawLine.trim().length === 0) {
        continue;
      }

      const fields = this.splitCsvLine(rawLine);
      const entry = this.buildEntry(fields, columnIndex, entries.length);
      if (entry) {
        entries.push(entry);
      } else {
        errors.push({ lineNumber: i + 1, rawLine, reason: 'Row is missing IP or status column data' });
      }
    }

    return { entries, errors };
  }

  private buildEntry(
    fields: readonly string[],
    columnIndex: ColumnIndexMap,
    nextId: number,
  ): LogEntry | null {
    const ipAddress = this.fieldAt(fields, columnIndex.ip);
    const statusRaw = this.fieldAt(fields, columnIndex.status);
    if (!ipAddress || !statusRaw) {
      return null;
    }

    const statusCode = Number.parseInt(statusRaw, 10);
    if (Number.isNaN(statusCode)) {
      return null;
    }

    const timestampRaw = this.fieldAt(fields, columnIndex.timestamp);
    const timestamp = timestampRaw ? new Date(timestampRaw) : new Date(0);

    const sizeRaw = this.fieldAt(fields, columnIndex.size);
    const responseSize = sizeRaw && sizeRaw !== '-' ? Number.parseInt(sizeRaw, 10) || 0 : 0;

    return {
      id: nextId,
      ipAddress,
      timestamp: Number.isNaN(timestamp.getTime()) ? new Date(0) : timestamp,
      method: this.normalizeMethod(this.fieldAt(fields, columnIndex.method) ?? 'GET'),
      url: this.fieldAt(fields, columnIndex.url) ?? '/',
      protocol: this.fieldAt(fields, columnIndex.protocol) ?? 'HTTP/1.1',
      statusCode,
      responseSize,
      rawLine: fields.join(','),
    };
  }

  private fieldAt(fields: readonly string[], index: number): string | null {
    return index >= 0 && index < fields.length ? fields[index].trim() : null;
  }

  private normalizeMethod(method: string): HttpMethod {
    const upper = method.toUpperCase();
    return CsvLogParser.VALID_METHODS.has(upper) ? (upper as HttpMethod) : 'UNKNOWN';
  }

  private normalizeHeader(column: string): string {
    return column.trim().toLowerCase().replace(/[^a-z]/g, '');
  }

  private findColumnIndex(header: readonly string[], key: keyof typeof CsvLogParser.COLUMN_ALIASES): number {
    const aliases = CsvLogParser.COLUMN_ALIASES[key];
    return header.findIndex((col) => aliases.includes(col));
  }

  /** Minimal CSV splitter supporting quoted fields containing commas. */
  private splitCsvLine(line: string): string[] {
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        fields.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    fields.push(current);
    return fields;
  }
}
