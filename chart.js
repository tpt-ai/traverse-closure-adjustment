/* Small SVG chart helpers shared by the tools. No libraries, no network. */
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function fmtNum(v, digits) {
  if (!isFinite(v)) return "–";
  var d = digits === undefined ? 3 : digits;
  var a = Math.abs(v);
  if (a !== 0 && (a >= 1e6 || a < 1e-3)) return v.toExponential(2);
  return String(Number(v.toFixed(d)));
}

// Value of a limit that is either a number or a per-point array.
function at(v, i) { return Array.isArray(v) ? v[i] : v; }

// Index-based control chart. ys: values; lines: [{y: number|array, label, color, dash}];
// bad: indices to mark in red. opts: {label, height}
function svgControl(ys, lines, opts) {
  opts = opts || {};
  var W = 640, H = opts.height || 240, pl = 52, pr = 70, pt = 14, pb = 24;
  var all = ys.slice();
  lines.forEach(function (l) {
    if (Array.isArray(l.y)) all = all.concat(l.y); else all.push(l.y);
  });
  all = all.filter(function (v) { return isFinite(v); });
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  if (lo === hi) { lo -= 1; hi += 1; }
  var pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
  var n = ys.length;
  function X(i) { return pl + (n <= 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (n - 1)); }
  function Y(v) { return pt + (hi - v) * (H - pt - pb) / (hi - lo); }
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.label || "Control chart") + '">';
  for (var k = 0; k <= 4; k++) {
    var gv = lo + (hi - lo) * k / 4;
    s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(gv) + '" y2="' + Y(gv) + '" stroke="#2a2e3a"/>';
    s += '<text x="' + (pl - 6) + '" y="' + (Y(gv) + 4) + '" fill="#9ab" font-size="11" text-anchor="end">' + esc(fmtNum(gv, 2)) + '</text>';
  }
  lines.forEach(function (l) {
    var col = l.color || "#f5a623";
    var dash = l.dash ? ' stroke-dasharray="' + l.dash + '"' : "";
    if (Array.isArray(l.y)) {
      var p = "";
      l.y.forEach(function (v, i) { if (isFinite(v)) p += (p ? "L" : "M") + X(i) + " " + Y(v) + " "; });
      s += '<path d="' + p + '" fill="none" stroke="' + col + '" stroke-width="1.2"' + dash + '/>';
      var lastY = l.y[l.y.length - 1];
      s += '<text x="' + (W - pr + 4) + '" y="' + (Y(lastY) + 4) + '" fill="' + col + '" font-size="11">' + esc(l.label) + '</text>';
    } else {
      s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(l.y) + '" y2="' + Y(l.y) + '" stroke="' + col + '" stroke-width="1.2"' + dash + '/>';
      s += '<text x="' + (W - pr + 4) + '" y="' + (Y(l.y) + 4) + '" fill="' + col + '" font-size="11">' + esc(l.label) + '</text>';
    }
  });
  var path = "";
  ys.forEach(function (v, i) { if (isFinite(v)) path += (path ? "L" : "M") + X(i) + " " + Y(v) + " "; });
  s += '<path d="' + path + '" fill="none" stroke="#67e8f9" stroke-width="1.5"/>';
  var bad = opts.bad || [];
  ys.forEach(function (v, i) {
    if (!isFinite(v)) return;
    var red = bad.indexOf(i) !== -1;
    s += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="' + (red ? 4.5 : 3) + '" fill="' + (red ? "#f87171" : "#67e8f9") + '"/>';
  });
  if (n <= 40) {
    ys.forEach(function (v, i) {
      s += '<text x="' + X(i) + '" y="' + (H - 6) + '" fill="#778" font-size="10" text-anchor="middle">' + (opts.xLabels ? esc(opts.xLabels[i]) : i + 1) + '</text>';
    });
  }
  return s + "</svg>";
}

// X-Y plot. series: [{name, color, pts: [[x, y], ...], line: true|false}]
// opts: {label, xLabel, yLabel, logX, xMin, xMax, yMin, yMax, hLines: [{y, label}], vLines: [{x, label}]}
function svgXY(series, opts) {
  opts = opts || {};
  var W = 640, H = 300, pl = 56, pr = 16, pt = 16, pb = 40;
  var xs = [], ys = [];
  series.forEach(function (sr) { sr.pts.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
  var tx = function (x) { return opts.logX ? Math.log10(x) : x; };
  var xMin = opts.xMin !== undefined ? opts.xMin : Math.min.apply(null, xs.map(tx));
  var xMax = opts.xMax !== undefined ? opts.xMax : Math.max.apply(null, xs.map(tx));
  var yMin = opts.yMin !== undefined ? opts.yMin : Math.min(0, Math.min.apply(null, ys));
  var yMax = opts.yMax !== undefined ? opts.yMax : Math.max.apply(null, ys);
  if (xMin === xMax) xMax = xMin + 1;
  if (yMin === yMax) yMax = yMin + 1;
  function X(x) { return pl + (tx(x) - xMin) * (W - pl - pr) / (xMax - xMin); }
  function Y(y) { return pt + (yMax - y) * (H - pt - pb) / (yMax - yMin); }
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.label || "Plot") + '">';
  for (var k = 0; k <= 4; k++) {
    var gy = yMin + (yMax - yMin) * k / 4;
    s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(gy) + '" y2="' + Y(gy) + '" stroke="#2a2e3a"/>';
    s += '<text x="' + (pl - 6) + '" y="' + (Y(gy) + 4) + '" fill="#9ab" font-size="11" text-anchor="end">' + esc(fmtNum(gy, 2)) + '</text>';
  }
  for (var m = 0; m <= 4; m++) {
    var gx = xMin + (xMax - xMin) * m / 4;
    var gxv = opts.logX ? Math.pow(10, gx) : gx;
    s += '<text x="' + (pl + (W - pl - pr) * m / 4) + '" y="' + (H - 22) + '" fill="#9ab" font-size="11" text-anchor="middle">' + esc(fmtNum(gxv, 2)) + '</text>';
  }
  (opts.hLines || []).forEach(function (l) {
    s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(l.y) + '" y2="' + Y(l.y) + '" stroke="#f5a623" stroke-dasharray="5 4"/>';
    s += '<text x="' + (W - pr) + '" y="' + (Y(l.y) - 4) + '" fill="#f5a623" font-size="11" text-anchor="end">' + esc(l.label) + '</text>';
  });
  (opts.vLines || []).forEach(function (l) {
    s += '<line x1="' + X(l.x) + '" x2="' + X(l.x) + '" y1="' + pt + '" y2="' + (H - pb) + '" stroke="#f5a623" stroke-dasharray="5 4"/>';
    s += '<text x="' + (X(l.x) + 4) + '" y="' + (pt + 12) + '" fill="#f5a623" font-size="11">' + esc(l.label) + '</text>';
  });
  series.forEach(function (sr) {
    var col = sr.color || "#67e8f9";
    if (sr.line !== false && sr.pts.length > 1) {
      var d = "";
      sr.pts.forEach(function (p, i) { d += (i ? "L" : "M") + X(p[0]) + " " + Y(p[1]) + " "; });
      s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2"/>';
    }
    if (sr.marker !== false) {
      sr.pts.forEach(function (p) {
        s += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.5" fill="' + col + '"/>';
      });
    }
  });
  s += '<text x="' + ((pl + W - pr) / 2) + '" y="' + (H - 4) + '" fill="#9ab" font-size="12" text-anchor="middle">' + esc(opts.xLabel || "") + '</text>';
  s += '<text x="12" y="' + ((pt + H - pb) / 2) + '" fill="#9ab" font-size="12" transform="rotate(-90 12 ' + ((pt + H - pb) / 2) + ')" text-anchor="middle">' + esc(opts.yLabel || "") + '</text>';
  return s + "</svg>";
}

// Horizontal bar chart. items: [{label, value, color}]
function svgBars(items, opts) {
  opts = opts || {};
  var W = 640, rowH = 26, pl = 150, pr = 70, pt = 8;
  var H = pt + items.length * rowH + 10;
  var max = Math.max.apply(null, items.map(function (i) { return Math.abs(i.value); })) || 1;
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.label || "Bar chart") + '">';
  items.forEach(function (it, i) {
    var y = pt + i * rowH;
    var w = (W - pl - pr) * Math.abs(it.value) / max;
    s += '<text x="' + (pl - 8) + '" y="' + (y + 16) + '" fill="#cbd" font-size="12" text-anchor="end">' + esc(it.label) + '</text>';
    s += '<rect x="' + pl + '" y="' + (y + 4) + '" width="' + Math.max(w, 1) + '" height="16" rx="2" fill="' + (it.color || "#67e8f9") + '"/>';
    s += '<text x="' + (pl + w + 6) + '" y="' + (y + 16) + '" fill="#e8eaf0" font-size="12">' + esc(fmtNum(it.value, 2)) + '</text>';
  });
  return s + "</svg>";
}

if (typeof module !== "undefined") module.exports = { esc: esc, fmtNum: fmtNum, svgControl: svgControl, svgXY: svgXY, svgBars: svgBars };
