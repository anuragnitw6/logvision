import { LogParser, ParseOutcome } from '../../core/interfaces/log-parser.interface';
import { HttpMethod, LogEntry, LogParseError } from '../../core/models/log-entry.model';

/**
 * Parses the Apache Common Log Format (CLF):
 *
 *   127.0.0.1 - - [15/Jul/2009:14:58:59 -0700] "GET /index.html HTTP/1.1" 200 1043
 *
 * This class knows NOTHING about Angular, components, or the UI — it is a
 * pure function over strings. That isolation is what lets ParserFactoryService
 * swap in NginxLogParser, TomcatLogParser, etc. later without touching this
 * file or any component.
 */
export class ApacheLogParser implements LogParser {
  readonly formatName = 'Apache Common Log Format';

  /**
   * Matches: IP  -  -  [timestamp]  "METHOD url PROTOCOL"  status  size
   * `size` may be "-" for responses with no body (e.g. 304 Not Modified),
   * which is normalized to 0.
   */
  private static readonly LINE_PATTERN =
    /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (\S+) (\S+)" (\d{3}) (\S+)/;

  private static readonly VALID_METHODS: ReadonlySet<string> = new Set([
    'GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS',
  ]);

  canParse(sampleLine: string): boolean {
    return ApacheLogParser.LINE_PATTERN.test(sampleLine.trim());
  }

  parse(lines: readonly string[]): ParseOutcome {
    const entries: LogEntry[] = [];
    const errors: LogParseError[] = [];

    lines.forEach((rawLine, index) => {
      const trimmed = rawLine.trim();
      if (trimmed.length === 0) {
        return; // silently skip blank lines, they are not errors
      }

      const entry = this.parseLine(trimmed, index, entries.length);
      if (entry) {
        entries.push(entry);
      } else {
        errors.push({
          lineNumber: index + 1,
          rawLine: trimmed,
          reason: 'Line does not match Apache Common Log Format',
        });
      }
    });

    return { entries, errors };
  }

  private parseLine(line: string, lineIndex: number, nextId: number): LogEntry | null {
    const match = ApacheLogParser.LINE_PATTERN.exec(line);
    if (!match) {
      return null;
    }

    const [, ipAddress, timestampRaw, methodRaw, url, protocol, statusRaw, sizeRaw] = match;

    const timestamp = this.parseApacheTimestamp(timestampRaw);
    if (!timestamp) {
      return null;
    }

    return {
      id: nextId,
      ipAddress,
      timestamp,
      method: this.normalizeMethod(methodRaw),
      url,
      protocol,
      statusCode: Number.parseInt(statusRaw, 10),
      responseSize: sizeRaw === '-' ? 0 : Number.parseInt(sizeRaw, 10),
      rawLine: line,
    };
  }

  private normalizeMethod(method: string): HttpMethod {
    return ApacheLogParser.VALID_METHODS.has(method) ? (method as HttpMethod) : 'UNKNOWN';
  }

  /**
   * Converts Apache's "15/Jul/2009:14:58:59 -0700" format into a Date.
   * Built manually rather than via Date.parse, which does not reliably
   * handle this format across browsers.
   */
  private parseApacheTimestamp(raw: string): Date | null {
    const match = /^(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-]\d{4})$/.exec(raw);
    if (!match) {
      return null;
    }

    const [, day, monthAbbr, year, hour, minute, second, timezoneOffset] = match;
    const monthIndex = ApacheLogParser.MONTHS.indexOf(monthAbbr);
    if (monthIndex === -1) {
      return null;
    }

    // Build an ISO-8601 string so the browser-native Date parser (which
    // reliably handles ISO + numeric offsets) does the timezone math for us.
    const isoString = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${day}T${hour}:${minute}:${second}${timezoneOffset.slice(0, 3)}:${timezoneOffset.slice(3)}`;
    const date = new Date(isoString);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  private static readonly MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
}
