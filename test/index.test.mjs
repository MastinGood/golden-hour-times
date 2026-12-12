import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sunDay, sunTimes, GOLDEN, BLUE } from '../index.js';

const mins = (a, b) => Math.abs(a.getTime() - b.getTime()) / 6e4;

test('the elevation ranges are the documented ones', () => {
  assert.deepEqual(GOLDEN, [-4, 6]);
  assert.deepEqual(BLUE, [-6, -4]);
});

test('London, midsummer 2026: sunrise about 03:43 UTC and sunset about 20:21 UTC', () => {
  const d = sunDay(2026, 6, 21, 51.5074, -0.1278);
  assert.ok(mins(d.sunrise, new Date('2026-06-21T03:43:00Z')) < 4, d.sunrise.toISOString());
  assert.ok(mins(d.sunset, new Date('2026-06-21T20:21:00Z')) < 4, d.sunset.toISOString());
});

test('the equator at an equinox: day length about 12 hours, noon about 12:00 at Greenwich', () => {
  const d = sunDay(2026, 3, 20, 0, 0);
  assert.ok(mins(d.noon, new Date('2026-03-20T12:07:00Z')) < 3, d.noon.toISOString());
  const hours = (d.sunset - d.sunrise) / 36e5;
  assert.ok(hours > 12 && hours < 12.2, String(hours));
});

test('the order of the day: blue, golden, sunrise ... sunset, golden, blue', () => {
  const d = sunDay(2026, 12, 14, 14.5995, 120.9842), t = (x) => x.getTime();
  assert.ok(t(d.morning.blue.start) < t(d.morning.blue.end));
  assert.equal(t(d.morning.blue.end), t(d.morning.golden.start));
  assert.ok(t(d.morning.golden.start) < t(d.sunrise) && t(d.sunrise) < t(d.morning.golden.end));
  assert.ok(t(d.morning.golden.end) < t(d.noon) && t(d.noon) < t(d.evening.golden.start));
  assert.ok(t(d.evening.golden.start) < t(d.sunset) && t(d.sunset) < t(d.evening.golden.end));
  assert.equal(t(d.evening.golden.end), t(d.evening.blue.start));
});

test('golden hour is under an hour in the tropics and longer far from the equator in summer', () => {
  const m = sunDay(2026, 12, 14, 14.5995, 120.9842), l = sunDay(2026, 6, 21, 51.5, -0.12);
  const len = (s) => (s.end - s.start) / 6e4;
  assert.ok(len(m.evening.golden) > 40 && len(m.evening.golden) < 55, String(len(m.evening.golden)));
  assert.ok(len(l.evening.golden) > 75, String(len(l.evening.golden)));
});

test('near the pole in winter the sun never reaches the angle: spans are null', () => {
  const d = sunDay(2026, 12, 21, 78.2, 15.6);
  assert.equal(d.sunrise, null);
  assert.equal(d.sunset, null);
  assert.equal(d.evening.golden, null);
});

test('sunTimes takes the calendar day in the time zone, not in UTC', () => {
  // 22:00 UTC on 13 December is already the 14th in Manila
  const when = new Date('2026-12-13T22:00:00Z');
  const a = sunTimes(when, 14.5995, 120.9842, 'Asia/Manila'), b = sunDay(2026, 12, 14, 14.5995, 120.9842);
  assert.equal(a.sunset.getTime(), b.sunset.getTime());
  const c = sunTimes(when, 14.5995, 120.9842), d = sunDay(2026, 12, 13, 14.5995, 120.9842);
  assert.equal(c.sunset.getTime(), d.sunset.getTime());
});
