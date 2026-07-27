import { Injectable } from '@angular/core';
import { LogProcessorErrorResponse, LogProcessorRequest, LogProcessorResponse } from '../workers/log-processor.worker';

/**
 * Promise-based wrapper around log-processor.worker.ts.
 *
 * Every consumer (UploadPage) just calls `process(fileName, size, lines)`
 * and awaits a result — the worker plumbing (postMessage/onmessage,
 * error handling, cleanup) lives in exactly one place.
 */
@Injectable({
  providedIn: 'root',
})
export class LogProcessorWorkerService {
  process(fileName: string, fileSizeBytes: number, lines: readonly string[]): Promise<LogProcessorResponse> {
    return new Promise((resolve, reject) => {
      if (typeof Worker === 'undefined') {
        reject(new Error('Web Workers are not supported in this browser.'));
        return;
      }

      const worker = new Worker(new URL('../workers/log-processor.worker', import.meta.url));

      worker.onmessage = ({ data }: MessageEvent<LogProcessorResponse | LogProcessorErrorResponse>) => {
        if ('error' in data) {
          reject(new Error(data.error));
        } else {
          resolve(data);
        }
        worker.terminate();
      };

      worker.onerror = (event) => {
        reject(new Error(event.message || 'Worker failed while processing the file.'));
        worker.terminate();
      };

      const request: LogProcessorRequest = { fileName, fileSizeBytes, lines };
      worker.postMessage(request);
    });
  }
}
