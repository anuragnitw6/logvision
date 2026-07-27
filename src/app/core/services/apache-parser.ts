import { Injectable } from '@angular/core';
import { ParseOutcome } from '../interfaces/log-parser.interface';
import { ApacheLogParser } from '../../parser/apache/apache-log-parser';

/**
 * Thin Angular-injectable wrapper around ApacheLogParser.
 *
 * Most of the app should go through ParserFactoryService (which is format-
 * agnostic), but this direct service exists for cases where the caller
 * already knows the file is Apache CLF and wants to skip format detection
 * — e.g. unit tests, or a future "force format" override in the UI.
 */
@Injectable({
  providedIn: 'root',
})
export class ApacheParserService {
  private readonly parser = new ApacheLogParser();

  readonly formatName = this.parser.formatName;

  canParse(sampleLine: string): boolean {
    return this.parser.canParse(sampleLine);
  }

  parse(lines: readonly string[]): ParseOutcome {
    return this.parser.parse(lines);
  }
}
