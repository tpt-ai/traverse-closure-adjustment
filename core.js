// Traverse closure and adjustment for a closed loop traverse, from azimuths (degrees clockwise from north) and distances.
// Latitude = d cos(az) (north), departure = d sin(az) (east). Standard Bowditch (compass) and transit rules.
// Pure functions, testable in Node.
(function (root) {
  var DEG = Math.PI / 180;

  // legs: [{ az, dist }] -> [{ az, dist, lat, dep }]
  function departures(legs) {
    return legs.map(function (l) {
      if (!(isFinite(l.az) && l.az >= 0 && l.az < 360)) throw new Error("Each azimuth must be 0 up to 360 degrees");
      if (!(isFinite(l.dist) && l.dist > 0)) throw new Error("Each distance must be above zero");
      return { az: l.az, dist: l.dist, lat: l.dist * Math.cos(l.az * DEG), dep: l.dist * Math.sin(l.az * DEG) };
    });
  }

  // Misclosure of a closed traverse. Totals should be zero when the loop closes.
  function misclosure(legs) {
    var L = departures(legs);
    var sumLat = L.reduce(function (s, l) { return s + l.lat; }, 0);
    var sumDep = L.reduce(function (s, l) { return s + l.dep; }, 0);
    var perimeter = L.reduce(function (s, l) { return s + l.dist; }, 0);
    var error = Math.sqrt(sumLat * sumLat + sumDep * sumDep);
    return { legs: L, sumLat: sumLat, sumDep: sumDep, error: error, perimeter: perimeter,
      ratio: error > 0 ? perimeter / error : Infinity, closure: error > 0 ? "1 : " + Math.round(perimeter / error) : "exact" };
  }

  // Adjust latitudes and departures. method: "bowditch" (by leg length) or "transit" (by absolute component).
  function adjust(legs, method) {
    var m = misclosure(legs);
    var L = m.legs;
    var sumAbsLat = L.reduce(function (s, l) { return s + Math.abs(l.lat); }, 0);
    var sumAbsDep = L.reduce(function (s, l) { return s + Math.abs(l.dep); }, 0);
    var out = L.map(function (l) {
      var cLat, cDep;
      if (method === "transit") {
        cLat = sumAbsLat ? -m.sumLat * Math.abs(l.lat) / sumAbsLat : 0;
        cDep = sumAbsDep ? -m.sumDep * Math.abs(l.dep) / sumAbsDep : 0;
      } else {
        cLat = -m.sumLat * l.dist / m.perimeter;
        cDep = -m.sumDep * l.dist / m.perimeter;
      }
      return { az: l.az, dist: l.dist, lat: l.lat, dep: l.dep, cLat: cLat, cDep: cDep,
        adjLat: l.lat + cLat, adjDep: l.dep + cDep };
    });
    return { legs: out, error: m.error, sumLat: m.sumLat, sumDep: m.sumDep, perimeter: m.perimeter, ratio: m.ratio, closure: m.closure };
  }

  // Coordinates of each station from a start point (N, E), using adjusted latitudes and departures.
  function coordinates(start, adjusted) {
    var pts = [{ n: start.n, e: start.e }];
    adjusted.forEach(function (l) {
      var last = pts[pts.length - 1];
      pts.push({ n: last.n + l.adjLat, e: last.e + l.adjDep });
    });
    return pts;
  }

  // Area by the coordinate (shoelace) formula on a closed set of points. Returns square units of the input.
  function area(pts) {
    var s = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      s += pts[i].e * pts[i + 1].n - pts[i + 1].e * pts[i].n;
    }
    return Math.abs(s) / 2;
  }

  var api = { departures: departures, misclosure: misclosure, adjust: adjust, coordinates: coordinates, area: area };
  if (typeof module !== "undefined") module.exports = api;
  root.Traverse = api;
})(typeof window !== "undefined" ? window : globalThis);
