import { HttpMethod } from './log-entry.model';

/** Number of requests for a given HTTP status code (e.g. 200, 404, 500). */
export interface StatusCount {
  readonly statusCode: number;
  readonly count: number;
}

/** A single point on the traffic-over-time chart (per hour or per day). */
export interface TrafficPoint {
  readonly label: string;
  readonly timestamp: Date;
  readonly requestCount: number;
}

/** A URL ranked by number of hits, used for the "Top URLs" chart/table. */
export interface TopUrl {
  readonly url: string;
  readonly requestCount: number;
  readonly totalBandwidth: number;
}

/** An IP address ranked by number of requests, used for "Top IPs". */
export interface TopIp {
  readonly ipAddress: string;
  readonly requestCount: number;
}

/** Count of requests broken down by HTTP method. */
export interface MethodCount {
  readonly method: HttpMethod;
  readonly count: number;
}
