import { LogEntry, LogParseError } from '../models/log-entry.model';

/**
 * Result of running a parser over a raw file's lines.
 */
export interface ParseOutcome {
  readonly entries: readonly LogEntry[];
  readonly errors: readonly LogParseError[];
}

/**
 * Contract every log-format parser must implement.
 *
 * This is the seam that keeps format-specific logic (Apache, Nginx,
 * Spring Boot, Tomcat, Docker, Kubernetes, ...) completely out of
 * components and services. Components only ever depend on this interface
 * via ParserFactoryService — never on a concrete parser class — so adding
 * a new log format later means writing one new class and registering it,
 * with zero changes to the UI layer.
 */
export interface LogParser {
  /** Human-readable name shown in the UI (e.g. "Apache Common Log Format"). */
  readonly formatName: string;

  /**
   * Cheap heuristic check (usually a regex test on the first non-empty
   * line) used by ParserFactoryService to auto-detect which parser
   * should handle a given file.
   */
  canParse(sampleLine: string): boolean;

  /**
   * Parses every line of the file. Malformed lines must be pushed into
   * `errors` rather than thrown, so one bad line never aborts the whole
   * upload.
   */
  parse(lines: readonly string[]): ParseOutcome;
}
