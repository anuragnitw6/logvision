import { LogParser } from '../../core/interfaces/log-parser.interface';

/**
 * Holds every registered LogParser and picks the right one for a given
 * file by sampling its first non-empty line against each parser's
 * `canParse()`.
 *
 * Deliberately framework-agnostic (no @Injectable here) so the factory
 * pattern itself is unit-testable in plain TypeScript. The Angular-facing
 * ParserFactoryService (core/services/parser-factory.ts) wraps a single
 * instance of this class and is what components/services actually inject.
 */
export class ParserRegistry {
  private readonly parsers: LogParser[] = [];

  register(parser: LogParser): void {
    this.parsers.push(parser);
  }

  /**
   * Returns the first registered parser whose canParse() accepts the
   * sample line, or null if no registered format matches.
   */
  detect(sampleLine: string): LogParser | null {
    return this.parsers.find((parser) => parser.canParse(sampleLine)) ?? null;
  }

  listRegisteredFormats(): readonly string[] {
    return this.parsers.map((parser) => parser.formatName);
  }
}
