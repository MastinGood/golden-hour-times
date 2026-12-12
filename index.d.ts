/** Sun elevation range in degrees [from, to] for golden hour: -4 to +6. */
export const GOLDEN: readonly [number, number];
/** Sun elevation range in degrees [from, to] for blue hour: -6 to -4. */
export const BLUE: readonly [number, number];

/** A stretch of time. */
export interface Span {
  start: Date;
  end: Date;
}

/** Golden hour and blue hour of one part of the day. A span is null when the sun never reaches that angle that day (near the poles). */
export interface Part {
  blue: Span | null;
  golden: Span | null;
}

export interface SunDay {
  /** Local solar noon. */
  noon: Date;
  /** The sun's upper edge crossing the horizon, with refraction; null when it does not rise or set. */
  sunrise: Date | null;
  sunset: Date | null;
  /** Morning: blue hour, then golden hour, ending when the sun reaches +6 degrees. */
  morning: { blue: Span | null; golden: Span | null };
  /** Evening: golden hour, then blue hour. */
  evening: { golden: Span | null; blue: Span | null };
}

/**
 * Sun times on the calendar day y-m-d (m from 1) at lat, lng (degrees, east positive).
 * The day is the place's own solar day, not UTC's.
 */
export function sunDay(y: number, m: number, d: number, lat: number, lng: number): SunDay;

/**
 * Sun times for the calendar day that `date` falls on in an IANA time zone (default "UTC").
 */
export function sunTimes(date: Date, lat: number, lng: number, timeZone?: string): SunDay;
