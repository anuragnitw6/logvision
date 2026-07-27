import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

/**
 * Converts an uploaded .xlsx/.xls workbook's first sheet into the same
 * CSV-shaped string lines that CsvLogParser already understands.
 *
 * This keeps exactly one parsing implementation (CsvLogParser) for both
 * CSV and Excel input, rather than writing a second parser that
 * duplicates the same column-detection logic.
 */
@Injectable({
  providedIn: 'root',
})
export class ExcelImportService {
  async convertToCsvLines(file: File): Promise<string[]> {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
    const firstSheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[firstSheetName];

    const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

    return rows.map((row) =>
      row
        .map((cell) => this.cellToCsvField(cell))
        .join(','),
    );
  }

  private cellToCsvField(cell: unknown): string {
    if (cell instanceof Date) {
      return cell.toISOString();
    }
    const value = String(cell ?? '');
    return value.includes(',') || value.includes('"')
      ? `"${value.replace(/"/g, '""')}"`
      : value;
  }
}
