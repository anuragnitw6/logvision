import { Injectable } from '@angular/core';
import { LogParser, ParseOutcome } from '../interfaces/log-parser.interface';
import { ApacheLogParser } from '../../parser/apache/apache-log-parser';
import { CsvLogParser } from '../../parser/csv/csv-log-parser';
import { ParserRegistry } from '../../parser/factory/parser-registry';

/**
 * Angular-facing entry point to the parser factory pattern.
 *
 * Components and other services depend ONLY on this service and the
 * LogParser interface — never on ApacheLogParser or any other concrete
 * parser directly. Adding support for Nginx, Tomcat, Docker, or
 * Kubernetes logs later means writing one new LogParser implementation
 * and adding a single `register()` line below; nothing else in the app
 * changes.
 */
@Injectable({
  providedIn: 'root',
})
export class ParserFactory {
  private readonly registry = new ParserRegistry();

  constructor() {
    // Register all supported formats here. Order matters only if two
    // formats could both match the same sample line.
    this.registry.register(new ApacheLogParser());
    this.registry.register(new CsvLogParser());
  }

  /** Formats currently supported, for display in the UI's "Supported Formats" list. */
  getSupportedFormats(): readonly string[] {
    return this.registry.listRegisteredFormats();
  }

  /**
   * Detects the log format from a sample line and parses every provided
   * line with the matching parser.
   *
   * @throws Error if no registered parser recognizes the sample line.
   */
  parse(lines: readonly string[]): ParseOutcome & { detectedFormat: string } {
    const sampleLine = lines.find((line) => line.trim().length > 0) ?? '';
    const parser = this.detectParser(sampleLine);

    const outcome = parser.parse(lines);
    return { ...outcome, detectedFormat: parser.formatName };
  }

  private detectParser(sampleLine: string): LogParser {
    const parser = this.registry.detect(sampleLine);
    if (!parser) {
      throw new Error(
        'Unable to detect log format. Supported formats: ' +
          this.registry.listRegisteredFormats().join(', '),
      );
    }
    return parser;
  }
}
