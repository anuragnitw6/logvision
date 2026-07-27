import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DashboardStatistics, LogEntry } from '../models';
import { formatBytes } from '../utils/format.util';

/**
 * Handles turning in-memory analytics data into downloadable files.
 * Everything here runs client-side — no server round trip, no upload of
 * the (potentially sensitive) log data anywhere.
 */
@Injectable({
  providedIn: 'root',
})
export class ExportService {
  private static readonly CSV_COLUMNS = [
    'IP Address', 'Timestamp', 'Method', 'URL', 'Protocol', 'Status Code', 'Response Size',
  ] as const;

  /** Exports the given entries (e.g. the currently filtered table rows) as a CSV file. */
  exportEntriesToCsv(entries: readonly LogEntry[], fileName = 'logvision-export.csv'): void {
    const header = ExportService.CSV_COLUMNS.join(',');
    const rows = entries.map((entry) =>
      [
        entry.ipAddress,
        entry.timestamp.toISOString(),
        entry.method,
        this.escapeCsvField(entry.url),
        entry.protocol,
        entry.statusCode,
        entry.responseSize,
      ].join(','),
    );

    const csvContent = [header, ...rows].join('\n');
    this.downloadBlob(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }), fileName);
  }

  /** Builds a multi-page PDF report: title, summary stats table, then top-URL/IP tables. */
  exportReportToPdf(
    statistics: DashboardStatistics,
    fileName = 'logvision-report.pdf',
    sourceFileName?: string,
  ): void {
    const doc = new jsPDF();
    const primaryColor: [number, number, number] = [37, 99, 235];

    doc.setFontSize(20);
    doc.setTextColor(...primaryColor);
    doc.text('LogVision Report', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    const generatedLine = sourceFileName
      ? `Source file: ${sourceFileName}  |  Generated: ${new Date().toLocaleString()}`
      : `Generated: ${new Date().toLocaleString()}`;
    doc.text(generatedLine, 14, 27);

    autoTable(doc, {
      startY: 34,
      head: [['Metric', 'Value']],
      body: this.statisticsToRows(statistics),
      headStyles: { fillColor: primaryColor },
      theme: 'grid',
      styles: { fontSize: 10 },
    });

    doc.save(fileName);
  }

  private statisticsToRows(statistics: DashboardStatistics): string[][] {
    return [
      ['Total Requests', statistics.totalRequests.toLocaleString()],
      ['Unique Visitors', statistics.uniqueVisitors.toLocaleString()],
      ['404 Errors', statistics.notFoundCount.toLocaleString()],
      ['500 Errors', statistics.serverErrorCount.toLocaleString()],
      ['Total Bandwidth', formatBytes(statistics.totalBandwidthBytes)],
      ['Average Response Size', formatBytes(statistics.averageResponseSizeBytes)],
      ['Largest Response', formatBytes(statistics.largestResponseBytes)],
      ['Peak Traffic Hour', statistics.peakHour],
      ['Most Visited URL', statistics.mostVisitedUrl],
      ['Most Common Method', statistics.mostCommonMethod],
      ['Requests / Minute', statistics.requestsPerMinute.toString()],
      ['Requests / Hour', statistics.requestsPerHour.toString()],
    ];
  }

  private escapeCsvField(value: string): string {
    return value.includes(',') || value.includes('"')
      ? `"${value.replace(/"/g, '""')}"`
      : value;
  }

  private downloadBlob(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  }
}
