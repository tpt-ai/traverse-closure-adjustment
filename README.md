# Traverse Closure Adjustment – Free Demo

Browser tool for one closed loop traverse. Enter azimuths and distances, get the misclosure, closure ratio and the Bowditch (compass) adjustment of each leg, plus the adjusted station coordinates. Static HTML/CSS/JS, no backend, works on GitHub Pages. Nothing is uploaded.

![Demo: unadjusted and adjusted traverse](01-demo.png)

**[Buy the full version](https://tpt12.gumroad.com/l/traverse-closure-adjustment)** <!-- placeholder: check the listing exists before publishing; also BUY_URL in app.js -->

## What the demo does
- Latitude and departure of each leg from azimuth and distance
- Misclosure, closure ratio (1 : n) and perimeter
- Bowditch adjustment of each leg, by leg length
- Chart of unadjusted and adjusted traverse
- Sample loop button

## Demo limits
- One loop of up to six legs, Bowditch rule only
- No transit rule, area, export or saved surveys. Those buttons are locked and show an upsell popup.

## Full version
Adds the transit rule, the area of the traverse (coordinate method), loops of any length, station coordinates, CSV export, print-to-PDF and saved surveys in your browser.

## Run
Open `index.html` in a browser, or `python -m http.server` and visit http://localhost:8000.

## Licence

Dual-licensed under MIT OR Apache-2.0. See [LICENSE](LICENSE), [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).

The paid full version is sold separately on Gumroad and is not covered by this licence.

## Disclaimer
Estimates only. Azimuths are entered in decimal degrees; this tool does not read quadrant bearings. The adjustment is a standard closure correction, not a survey, boundary or legal description. Check against your survey standards.
