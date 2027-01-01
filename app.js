(function () {
  var BUY_URL = "https://tpt12.gumroad.com/l/traverse-closure-adjustment"; // placeholder: check the listing exists before publishing
  var MAX_LEGS = 6;
  var $ = function (id) { return document.getElementById(id); };
  ["buyTop", "buyModal"].forEach(function (id) { $(id).href = BUY_URL; });
  var SAMPLE = [{ az: "2", dist: "100.02" }, { az: "89", dist: "99.97" }, { az: "181", dist: "100.03" }, { az: "268", dist: "99.99" }];

  function lock(feature) {
    $("mTitle").textContent = feature + " is in the full version";
    $("mText").textContent = "The free demo adjusts one closed loop of up to six legs by the Bowditch rule. The full version adds the transit rule, the area of the traverse, longer loops, export and saved surveys.";
    $("modal").hidden = false;
  }
  $("mClose").onclick = function () { $("modal").hidden = true; };
  document.querySelectorAll("button.locked").forEach(function (b) {
    b.onclick = function () { lock(b.getAttribute("data-feature")); };
  });

  function addLeg(v) {
    v = v || { az: "", dist: "" };
    var row = document.createElement("div");
    row.className = "calc line";
    row.innerHTML =
      '<label>Azimuth (°)<input data-k="az" type="number" min="0" max="359.999999" step="any"></label>' +
      '<label>Distance<input data-k="dist" type="number" min="0" step="any"></label>' +
      '<button class="ghost">Remove</button>';
    row.querySelector('[data-k="az"]').value = v.az;
    row.querySelector('[data-k="dist"]').value = v.dist;
    row.querySelectorAll("[data-k]").forEach(function (el) { el.addEventListener("input", render); });
    row.querySelector("button").onclick = function () { row.remove(); updateCap(); render(); };
    $("legs").appendChild(row);
    updateCap();
  }
  function readLegs() {
    return Array.prototype.map.call($("legs").querySelectorAll(".line"), function (row) {
      return {
        az: row.querySelector('[data-k="az"]').value === "" ? NaN : Number(row.querySelector('[data-k="az"]').value),
        dist: row.querySelector('[data-k="dist"]').value === "" ? NaN : Number(row.querySelector('[data-k="dist"]').value)
      };
    });
  }
  function updateCap() {
    var n = $("legs").children.length;
    $("legCap").textContent = n + " of " + MAX_LEGS + " legs in the demo";
    $("addLeg").disabled = n >= MAX_LEGS;
  }
  function num(id) { var v = $(id).value; return v === "" ? NaN : Number(v); }

  function render() {
    $("error").hidden = true;
    var legs = readLegs();
    var r;
    try {
      if (legs.length < 3) throw new Error("Enter at least three legs to close a loop");
      r = Traverse.adjust(legs, "bowditch");
    } catch (e) {
      $("error").textContent = e.message; $("error").hidden = false;
      $("kpi").innerHTML = ""; $("chart").innerHTML = ""; $("table").innerHTML = "";
      return;
    }
    var start = { n: num("n0") || 0, e: num("e0") || 0 };
    var adjPts = Traverse.coordinates(start, r.legs);
    var rawPts = Traverse.coordinates(start, Traverse.departures(legs).map(function (l) {
      return { adjLat: l.lat, adjDep: l.dep };
    }));

    $("kpi").innerHTML =
      '<div><span>Misclosure</span><b>' + fmtNum(r.error, 4) + '</b></div>' +
      '<div><span>Closure ratio</span><b>' + r.closure + '</b></div>' +
      '<div><span>Perimeter</span><b>' + fmtNum(r.perimeter, 4) + '</b></div>' +
      '<div><span>Northing / easting error</span><b>' + fmtNum(r.sumLat, 3) + ' / ' + fmtNum(r.sumDep, 3) + '</b></div>';

    var allX = rawPts.concat(adjPts).map(function (p) { return p.e; });
    var allY = rawPts.concat(adjPts).map(function (p) { return p.n; });
    var pad = Math.max(Math.max.apply(null, allX) - Math.min.apply(null, allX), Math.max.apply(null, allY) - Math.min.apply(null, allY)) * 0.1 || 1;
    var bounds = { xMin: Math.min.apply(null, allX) - pad, xMax: Math.max.apply(null, allX) + pad, yMin: Math.min.apply(null, allY) - pad, yMax: Math.max.apply(null, allY) + pad };
    $("chart").innerHTML = svgXY([
      { name: "unadjusted", pts: rawPts.map(function (p) { return [p.e, p.n]; }), color: "#f5a623", marker: true },
      { name: "adjusted", pts: adjPts.map(function (p) { return [p.e, p.n]; }), color: "#67e8f9", marker: true }
    ], Object.assign({ xLabel: "Easting", yLabel: "Northing", label: "Unadjusted and adjusted traverse" }, bounds));

    var rows = ["<tr><th>Leg</th><th>Azimuth</th><th>Distance</th><th>Correction ΔN</th><th>Correction ΔE</th><th>Adjusted ΔN</th><th>Adjusted ΔE</th></tr>"];
    r.legs.forEach(function (l, i) {
      rows.push("<tr><td>" + (i + 1) + "</td><td>" + fmtNum(l.az, 4) + "</td><td>" + fmtNum(l.dist, 4) + "</td><td>" +
        fmtNum(l.cLat, 4) + "</td><td>" + fmtNum(l.cDep, 4) + "</td><td>" + fmtNum(l.adjLat, 4) + "</td><td>" + fmtNum(l.adjDep, 4) + "</td></tr>");
    });
    $("table").innerHTML = "<table>" + rows.join("") + "</table>";
  }

  $("addLeg").onclick = function () { addLeg(); render(); };
  $("sample").onclick = function () {
    $("legs").innerHTML = "";
    SAMPLE.forEach(addLeg);
    $("n0").value = "1000"; $("e0").value = "1000";
    render();
  };
  $("clear").onclick = function () {
    $("legs").innerHTML = ""; $("n0").value = ""; $("e0").value = "";
    updateCap(); render();
  };
  ["n0", "e0"].forEach(function (id) { $(id).addEventListener("input", render); });

  $("sample").onclick();
})();
