# Traverse Closure Adjustment - Free Demo

A free browser demo for checking and adjusting one closed traverse. Enter the azimuth and distance of each leg, and get the misclosure, the closure ratio and the Bowditch correction for every leg, with the adjusted station coordinates.

**[Try the free demo](https://tpt-ai.github.io/traverse-closure-adjustment/)**

## Screenshots

![Demo, desktop view](01-demo.png)
![Demo after changing the inputs](02-demo-changed.png)
![Upsell popup on a locked feature](03-demo-upsell.png)

## What it does

- Latitude and departure of each leg from azimuth and distance
- Misclosure, closure ratio (1 : n) and perimeter
- Bowditch adjustment of each leg, by leg length
- Chart of the unadjusted and adjusted traverse
- Sample loop

## How to use

1. Load the sample, or enter the start northing and easting and each leg's azimuth and distance.
2. Read the misclosure and the closure ratio.
3. Check each leg's correction and the adjusted stations.

## Free demo and full version

**Free demo includes:**

- One loop of up to six legs, Bowditch rule only
- No transit rule, area, export or saved surveys

**Full version adds:**

- Transit rule
- Area of the traverse (coordinate method)
- Loops of any length
- CSV export, print-to-PDF and saved surveys in your browser

## Get the full version

**Full version coming soon on Gumroad.** <!-- UPDATE WHEN LISTED: replace this line with [Buy the full version](URL) using the listing's real URL; the expected slug is the repo name. Not live as of 2027-01-01. -->

## Formulas and assumptions

- Latitude = distance x cos(azimuth); departure = distance x sin(azimuth), azimuth clockwise from north.
- Misclosure = square root of (sum of latitudes squared + sum of departures squared); ratio = perimeter / misclosure.
- Bowditch correction to a leg = minus (sum of its component's misclosure) x leg length / perimeter.

## Privacy

Everything runs in your browser. Nothing you enter is uploaded, sent to a server or saved.

## Run locally

Open `index.html` in a browser (no build step), or run `python -m http.server` in this folder and visit http://localhost:8000.

## Licence

Dual-licensed under MIT OR Apache-2.0. See [LICENSE](LICENSE), [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).

The paid full version is sold separately on Gumroad and is not covered by this licence.

## Disclaimer

Azimuths are decimal degrees; quadrant bearings are not read. This is a standard closure correction, not a survey, boundary or legal description. Check against your survey standards.
