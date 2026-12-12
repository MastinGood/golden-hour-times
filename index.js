// golden-hour-times: sun times for a place and a calendar day: sunrise, sunset, and the golden and blue hours around them.
// The sun's position follows the standard low-precision formulas (as in NOAA's calculator and the SunCalc library),
// good to about a minute away from the poles. This is the same code that runs on noktur.app/golden-hour/ and in the NOKTUR app.
// No dependencies; works in Node 18+ and any current browser.

// Sun elevation in degrees: golden hour from -4° to +6°, blue hour from -6° to -4° (as NOKTUR's Light clock).
export const GOLDEN = [-4, 6];
export const BLUE = [-6, -4];
const SUNRISE = -0.833;   // the sun's upper edge on the horizon, with refraction

const RAD = Math.PI / 180, DAY = 864e5, J1970 = 2440588, J2000 = 2451545, J0 = 0.0009, TILT = RAD * 23.4397;
const toDays = (ms) => ms / DAY - 0.5 + J1970 - J2000;
const fromJulian = (j) => new Date((j + 0.5 - J1970) * DAY);

function times(ms, lat, lng) {
  const lw = -lng * RAD, phi = lat * RAD, d = toDays(ms);
  const n = Math.round(d - J0 - lw / (2 * Math.PI));
  const ds = J0 + lw / (2 * Math.PI) + n;
  const M = RAD * (357.5291 + 0.98560028 * ds);
  const L = M + RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + RAD * 102.9372 + Math.PI;
  const dec = Math.asin(Math.sin(TILT) * Math.sin(L));
  const transit = (a) => J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const noon = transit(ds);
  // the moments the sun stands at elevation h (degrees), rising and setting; null when it never does that day
  const at = (h) => {
    const c = (Math.sin(h * RAD) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
    if (c < -1 || c > 1) return null;
    const set = transit(J0 + (Math.acos(c) + lw) / (2 * Math.PI) + n);
    return { rise: fromJulian(noon - (set - noon)), set: fromJulian(set) };
  };
  return { noon: fromJulian(noon), at };
}

const span = (a, b) => (a && b ? { start: a, end: b } : null);

/** Sun times on the calendar day y-m-d (m from 1) at lat, lng (degrees, east positive). */
export function sunDay(y, m, d, lat, lng) {
  // that day's local solar noon, so the day is the place's own and not UTC's
  const { noon, at } = times(Date.UTC(y, m - 1, d, 12) - (lng / 15) * 36e5, lat, lng);
  const sr = at(SUNRISE), g6 = at(GOLDEN[1]), g4 = at(GOLDEN[0]), b6 = at(BLUE[0]);
  return {
    noon,
    sunrise: sr?.rise ?? null, sunset: sr?.set ?? null,
    morning: { blue: span(b6?.rise, g4?.rise), golden: span(g4?.rise, g6?.rise) },
    evening: { golden: span(g6?.set, g4?.set), blue: span(g4?.set, b6?.set) },
  };
}

/**
 * Sun times for the calendar day that `date` falls on in time zone `timeZone` (an IANA name such as "Asia/Manila"; default UTC).
 * A convenience over sunDay() for when you have a moment in time rather than a y-m-d.
 */
export function sunTimes(date, lat, lng, timeZone = 'UTC') {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone }).format(date).split('-').map(Number);
  return sunDay(y, m, d, lat, lng);
}
