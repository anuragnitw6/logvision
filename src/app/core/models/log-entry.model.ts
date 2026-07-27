/**
 * Canonical representation of a single parsed log line.
 *
 * This shape is intentionally format-agnostic: whether the source line came
 * from Apache, Nginx, or Kubernetes, every parser normalizes into this same
 * structure so the UI never has to know which format produced it.
 */
export interface LogEntry {
  readonly id: number;
  readonly ipAddress: string;
  readonly timestamp: Date;
  readonly method: HttpMethod;
  readonly url: string;
  readonly protocol: string;
  readonly statusCode: number;
  readonly responseSize: number;
  readonly rawLine: string;
}

export type HttpMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'DELETE'
  | 'PATCH'
  | 'HEAD'
  | 'OPTIONS'
  | 'UNKNOWN';

/**
 * A line that failed to parse. Kept separate from LogEntry so malformed
 * input never silently corrupts analytics calculations.
 */
export interface LogParseError {
  readonly lineNumber: number;
  readonly rawLine: string;
  readonly reason: string;
}
