import { Injectable } from '@angular/core';
import { formatBytes } from '../utils/format.util';

/** Raw result of reading a File object, before any log-format parsing happens. */
export interface RawFileContent {
  readonly fileName: string;
  readonly fileSizeBytes: number;
  readonly lines: readonly string[];
}

/**
 * Reads a File selected via drag-and-drop or the browse dialog into memory
 * as plain text lines. Deliberately knows nothing about log formats —
 * that is ParserFactory's job. Kept separate so file I/O concerns (size
 * limits, encoding, drag events) never leak into parsing logic.
 */
@Injectable({
  providedIn: 'root',
})
export class FileUploadService {
  /** Files larger than this are rejected client-side to keep the tab responsive. */
  /**
   * Raised from 200 MB. 2 GB is a soft ceiling — the browser tab itself
   * (not this check) becomes the real limit past a few GB, since every
   * parsed LogEntry still has to live in memory as a JS object.
   */
  static readonly MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB

  async readFile(file: File): Promise<RawFileContent> {
    if (file.size > FileUploadService.MAX_FILE_SIZE_BYTES) {
      throw new Error(
        `File is too large (${formatBytes(file.size)}). Maximum supported size is ${formatBytes(FileUploadService.MAX_FILE_SIZE_BYTES)}.`,
      );
    }

    const lines = await this.streamLines(file);

    return {
      fileName: file.name,
      fileSizeBytes: file.size,
      lines,
    };
  }

  /**
   * Streams the file as UTF-8 text in chunks, splitting into lines as it
   * goes, instead of file.text() which decodes the entire file into one
   * JS string at once. Keeps peak memory well below 2x the file size.
   */
  private async streamLines(file: File): Promise<string[]> {
    const stream = file.stream().pipeThrough(new TextDecoderStream('utf-8'));
    const reader = stream.getReader();

    const lines: string[] = [];
    let carry = ''; // holds a possibly-incomplete final line from the previous chunk

    for (;;) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }

      carry += value;
      const parts = carry.split(/\r\n|\r|\n/);
      carry = parts.pop() ?? ''; // last part may be incomplete, carry it into the next chunk

      for (const line of parts) {
        if (line.trim().length > 0) {
          lines.push(line);
        }
      }
    }

    if (carry.trim().length > 0) {
      lines.push(carry);
    }

    return lines;
  }

  /** Human-readable file size, e.g. "3.4 MB", for the upload card. */
  formatFileSize(bytes: number): string {
    return formatBytes(bytes);
  }
}
