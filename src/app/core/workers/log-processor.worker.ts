/// <reference lib="webworker" />

import { ParserFactory } from '../services/parser-factory';
import { AnalyticsService } from '../services/analytics';
import { UploadResult } from '../models';

/** Message shape sent FROM the main thread TO this worker. */
export interface LogProcessorRequest {
  readonly fileName: string;
  readonly fileSizeBytes: number;
  readonly lines: readonly string[];
}

/** Message shape sent FROM this worker back TO the main thread. */
export interface LogProcessorResponse {
  readonly uploadResult: UploadResult;
  readonly statistics: ReturnType<AnalyticsService['computeStatistics']>;
  readonly statusCounts: ReturnType<AnalyticsService['computeStatusCounts']>;
  readonly methodCounts: ReturnType<AnalyticsService['computeMethodCounts']>;
  readonly trafficByHour: ReturnType<AnalyticsService['computeTrafficByHour']>;
  readonly trafficByDay: ReturnType<AnalyticsService['computeTrafficByDay']>;
  readonly topUrls: ReturnType<AnalyticsService['computeTopUrls']>;
  readonly topIps: ReturnType<AnalyticsService['computeTopIps']>;
  readonly responseSizeDistribution: ReturnType<AnalyticsService['computeResponseSizeDistribution']>;
}

/** Error message shape sent back on failure. */
export interface LogProcessorErrorResponse {
  readonly error: string;
}

// ParserFactory and AnalyticsService have no constructor dependencies, so
// they can be instantiated directly here without Angular's DI container —
// this worker runs completely outside the Angular injector context.
const parserFactory = new ParserFactory();
const analyticsService = new AnalyticsService();

addEventListener('message', ({ data }: MessageEvent<LogProcessorRequest>) => {
  try {
    const { fileName, fileSizeBytes, lines } = data;
    const { entries, errors, detectedFormat } = parserFactory.parse(lines);

    if (entries.length === 0) {
      const errorResponse: LogProcessorErrorResponse = {
        error:
          'No valid log entries could be parsed from this file. Please check the format and try again.',
      };
      postMessage(errorResponse);
      return;
    }

    const uploadResult: UploadResult = {
      fileName,
      fileSizeBytes,
      totalLines: lines.length,
      entries,
      errors,
      detectedFormat,
    };

    const response: LogProcessorResponse = {
      uploadResult,
      statistics: analyticsService.computeStatistics(entries),
      statusCounts: analyticsService.computeStatusCounts(entries),
      methodCounts: analyticsService.computeMethodCounts(entries),
      trafficByHour: analyticsService.computeTrafficByHour(entries),
      trafficByDay: analyticsService.computeTrafficByDay(entries),
      topUrls: analyticsService.computeTopUrls(entries, 20),
      topIps: analyticsService.computeTopIps(entries),
      responseSizeDistribution: analyticsService.computeResponseSizeDistribution(entries),
    };

    postMessage(response);
  } catch (error) {
    const errorResponse: LogProcessorErrorResponse = {
      error: error instanceof Error ? error.message : 'Unexpected error while processing the file.',
    };
    postMessage(errorResponse);
  }
});
