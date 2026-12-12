# golden-hour-times

Golden hour, blue hour, sunrise and sunset for any place on Earth and any day. About 70 lines, no dependencies, ESM with types.

It is the sun math behind [noktur.app/golden-hour/](https://noktur.app/golden-hour/) (golden hour times for dozens of cities, in 16 languages) and the NOKTUR camera app's Light clock, so a time you get here is the time they show.

## Install

```sh
npm install golden-hour-times
```

## Use

```js
import { sunDay, sunTimes } from 'golden-hour-times';

// the calendar day 2026-12-14 in Manila (latitude 14.5995, longitude 120.9842; east is positive)
const day = sunDay(2026, 12, 14, 14.5995, 120.9842);

day.sunset;                 // Date
day.evening.golden;         // { start: Date, end: Date }
day.evening.blue;           // { start: Date, end: Date }
day.morning.golden;         // { start: Date, end: Date }
day.morning.blue;           // { start: Date, end: Date }

// show it in the city's own time
const fmt = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit' });
fmt.format(day.evening.golden.start);   // "4:59 PM"
```

If you have a moment in time rather than a calendar date, `sunTimes(date, lat, lng, timeZone)` takes the day `date` falls on in that IANA time zone:

```js
sunTimes(new Date(), 51.5074, -0.1278, 'Europe/London');
```

Every span is `null` when the sun never reaches that angle that day (near the poles in summer or winter).

## What the words mean

| | Sun elevation |
| --- | --- |
| Golden hour | from 4 degrees below the horizon to 6 degrees above |
| Blue hour | 6 to 4 degrees below the horizon |
| Sunrise, sunset | the sun's upper edge on the horizon, with refraction (-0.833 degrees) |

Morning runs blue hour, then golden hour; evening runs golden hour, then blue hour.

## Accuracy

The sun's position uses the standard low-precision formulas (as in NOAA's solar calculator and the SunCalc library): good to about a minute away from the poles. Hills, buildings and clouds will end the light earlier or later where you stand. The same numbers are on noktur.app as open data: [noktur.app/data/](https://noktur.app/data/).

## Licence

MIT. If you use it in something public, a link to [noktur.app/golden-hour/](https://noktur.app/golden-hour/) is appreciated but not required.
