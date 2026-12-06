/* Brick Mosaic Maker: core math (no DOM, runs in Node too).
 * Photo pixels -> nearest colors from a small palette -> piece counts and a printable pattern.
 * Color names are generic. This project is not affiliated with LEGO, Perler, or any brand.
 */
(function (root) {
  "use strict";

  function P(name, hex) { return { name: name, hex: hex }; }

  var PALETTES = {
    brick: {
      label: "Brick colors (24)",
      colors: [
        P("White", "#f2f3f2"), P("Light gray", "#a0a5a9"), P("Dark gray", "#635f62"), P("Black", "#1b2a34"),
        P("Red", "#c4281b"), P("Dark red", "#7b2e2f"), P("Orange", "#da8540"), P("Yellow", "#f5cd2f"),
        P("Pale yellow", "#fff0a0"), P("Lime", "#a5ca18"), P("Green", "#287f46"), P("Dark green", "#184632"),
        P("Sky blue", "#b4d2e4"), P("Medium blue", "#5a93db"), P("Blue", "#0d69ab"), P("Navy", "#203a56"),
        P("Purple", "#6c50a0"), P("Pink", "#ff98c2"), P("Magenta", "#c8348c"), P("Tan", "#d7c599"),
        P("Brown", "#693f27"), P("Dark brown", "#352100"), P("Peach", "#f0b48a"), P("Teal", "#00969f")
      ]
    },
    bead: {
      label: "Bead colors (24)",
      colors: [
        P("White", "#f4f4f2"), P("Cream", "#f3e7c9"), P("Yellow", "#f7d51d"), P("Orange", "#f08a24"),
        P("Red", "#d1262b"), P("Burgundy", "#7a1f35"), P("Pink", "#f7a8c4"), P("Hot pink", "#e0359a"),
        P("Lavender", "#b9a4d8"), P("Purple", "#6a3fa0"), P("Light blue", "#9ed0ee"), P("Blue", "#2a6fc4"),
        P("Dark blue", "#1f2f6b"), P("Teal", "#1aa6a0"), P("Mint", "#a8e0c0"), P("Lime", "#9ccc2f"),
        P("Green", "#2e9a4a"), P("Dark green", "#1c5a3a"), P("Tan", "#d2b48a"), P("Peach", "#f4c3a0"),
        P("Brown", "#7a4a2a"), P("Light gray", "#b8b8b8"), P("Gray", "#7c7c7c"), P("Black", "#1c1c1e")
      ]
    },
    retro: {
      label: "Retro 16",
      colors: [
        P("Black", "#14101f"), P("Plum", "#3a1d4f"), P("Indigo", "#2d3a8c"), P("Blue", "#3f7fe0"),
        P("Cyan", "#4fd0e0"), P("Mint", "#8fe8b0"), P("Green", "#38a050"), P("Olive", "#6a7a2a"),
        P("Yellow", "#f5e050"), P("Orange", "#f08030"), P("Red", "#d03030"), P("Pink", "#f070a0"),
        P("Lilac", "#b090e0"), P("Brown", "#7a4a30"), P("Gray", "#8a8a98"), P("White", "#f4f0e8")
      ]
    },
    sunset: {
      label: "Cosmic sunset (10)",
      colors: [
        P("Night", "#0f0a2a"), P("Deep purple", "#3a1a6a"), P("Violet", "#6a2a8a"), P("Magenta", "#b02a8a"),
        P("Hot pink", "#f0407a"), P("Coral", "#ff7a5a"), P("Orange", "#ffa040"), P("Gold", "#ffd060"),
        P("Cream", "#fff0c8"), P("Dust", "#2a1a30")
      ]
    },
    pastel: {
      label: "Pastel (12)",
      colors: [
        P("Cream", "#fff6e0"), P("Blush", "#ffd1dc"), P("Peach", "#ffd8b8"), P("Butter", "#fff0a8"),
        P("Mint", "#c0f0d0"), P("Sky", "#b8e0f8"), P("Lilac", "#d8c8f0"), P("Rose", "#f0a0b8"),
        P("Sage", "#a8c8a0"), P("Periwinkle", "#a0a8e8"), P("Cocoa", "#8a6a5a"), P("Charcoal", "#4a4a58")
      ]
    },
    gray: {
      label: "Grayscale (6)",
      colors: [P("Black", "#101010"), P("Charcoal", "#3c3c3c"), P("Dark gray", "#6a6a6a"), P("Gray", "#9a9a9a"), P("Light gray", "#c8c8c8"), P("White", "#f4f4f4")]
    }
  };

  function hexToRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }

  // sRGB -> CIE Lab, so "nearest color" matches what the eye sees
  function rgbToLab(r, g, b) {
    function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    var R = lin(r), G = lin(g), B = lin(b);
    var X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
    function f(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
    return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
  }

  function prepPalette(colors) {
    return colors.map(function (c, i) { var rgb = hexToRgb(c.hex); return { i: i, name: c.name, hex: c.hex, rgb: rgb, lab: rgbToLab(rgb[0], rgb[1], rgb[2]) }; });
  }

  function nearest(pal, r, g, b) {
    var lab = rgbToLab(r, g, b), best = 0, bd = Infinity;
    for (var k = 0; k < pal.length; k++) {
      var l = pal[k].lab, d = (l[0] - lab[0]) * (l[0] - lab[0]) + (l[1] - lab[1]) * (l[1] - lab[1]) + (l[2] - lab[2]) * (l[2] - lab[2]);
      if (d < bd) { bd = d; best = k; }
    }
    return best;
  }

  // Saturation and contrast tweaks help a small palette hold up. 1 = unchanged.
  function adjust(rgba, o) {
    o = o || {}; var sat = o.saturation == null ? 1 : o.saturation, con = o.contrast == null ? 1 : o.contrast;
    var out = new Uint8ClampedArray(rgba.length);
    for (var i = 0; i < rgba.length; i += 4) {
      var r = rgba[i], g = rgba[i + 1], b = rgba[i + 2], gray = 0.299 * r + 0.587 * g + 0.114 * b;
      r = gray + (r - gray) * sat; g = gray + (g - gray) * sat; b = gray + (b - gray) * sat;
      r = 128 + (r - 128) * con; g = 128 + (g - 128) * con; b = 128 + (b - 128) * con;
      out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = 255;
    }
    return out;
  }

  // Map every pixel to a palette index. Optional Floyd-Steinberg dithering.
  function quantize(rgba, cols, rows, pal, dither) {
    var buf = new Float32Array(cols * rows * 3), x, y, i;
    for (i = 0; i < cols * rows; i++) { buf[i * 3] = rgba[i * 4]; buf[i * 3 + 1] = rgba[i * 4 + 1]; buf[i * 3 + 2] = rgba[i * 4 + 2]; }
    var grid = [];
    for (y = 0; y < rows; y++) {
      var row = [];
      for (x = 0; x < cols; x++) {
        var k = (y * cols + x) * 3;
        var r = Math.min(255, Math.max(0, buf[k])), g = Math.min(255, Math.max(0, buf[k + 1])), b = Math.min(255, Math.max(0, buf[k + 2]));
        var idx = nearest(pal, r, g, b); row.push(idx);
        if (dither) {
          var c = pal[idx].rgb, er = r - c[0], eg = g - c[1], eb = b - c[2];
          var spread = function (dx, dy, w) {
            var xx = x + dx, yy = y + dy; if (xx < 0 || xx >= cols || yy >= rows) return;
            var j = (yy * cols + xx) * 3; buf[j] += er * w; buf[j + 1] += eg * w; buf[j + 2] += eb * w;
          };
          spread(1, 0, 7 / 16); spread(-1, 1, 3 / 16); spread(0, 1, 5 / 16); spread(1, 1, 1 / 16);
        }
      }
      grid.push(row);
    }
    return grid;
  }

  function countPieces(grid, pal) {
    var counts = new Array(pal.length).fill(0), total = 0;
    grid.forEach(function (row) { row.forEach(function (i) { counts[i]++; total++; }); });
    return { counts: counts, total: total, used: counts.filter(function (c) { return c > 0; }).length };
  }

  // Limit the palette to the N colors the photo uses most, then map again.
  function mapWithLimit(rgba, cols, rows, colors, maxColors, dither) {
    var pal = prepPalette(colors), grid = quantize(rgba, cols, rows, pal, false), cnt = countPieces(grid, pal).counts;
    if (maxColors && maxColors < colors.length) {
      var keep = pal.map(function (p, i) { return { i: i, c: cnt[i] }; }).sort(function (a, b) { return b.c - a.c; }).slice(0, maxColors).map(function (o) { return o.i; }).sort(function (a, b) { return a - b; });
      pal = prepPalette(keep.map(function (i) { return colors[i]; }));
    }
    grid = quantize(rgba, cols, rows, pal, dither);
    return { pal: pal, grid: grid, stats: countPieces(grid, pal) };
  }

  var SYMBOLS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  // Each used color gets a symbol; most-used color gets A, and so on.
  function legend(pal, stats) {
    var order = pal.map(function (p, i) { return i; }).filter(function (i) { return stats.counts[i] > 0; })
      .sort(function (a, b) { return stats.counts[b] - stats.counts[a]; });
    var map = {};
    var items = order.map(function (i, n) { var it = { index: i, symbol: SYMBOLS[n % SYMBOLS.length], name: pal[i].name, hex: pal[i].hex, count: stats.counts[i] }; map[i] = it.symbol; return it; });
    return { items: items, symbolFor: map };
  }

  function sectionsOf(cols, rows, size) {
    var out = [];
    for (var y = 0; y < rows; y += size) for (var x = 0; x < cols; x += size) out.push({ x0: x, y0: y, x1: Math.min(cols, x + size), y1: Math.min(rows, y + size) });
    return out;
  }

  function patternCsv(grid, pal, leg) {
    var head = ["row\\col"]; for (var x = 1; x <= grid[0].length; x++) head.push(x);
    var lines = [head.join(",")];
    grid.forEach(function (row, y) { lines.push([y + 1].concat(row.map(function (i) { return leg.symbolFor[i]; })).join(",")); });
    return lines.join("\n") + "\n";
  }
  function countsCsv(leg) {
    return "symbol,color,hex,count\n" + leg.items.map(function (it) { return [it.symbol, it.name, it.hex, it.count].join(","); }).join("\n") + "\n";
  }

  var STUD_MM = 8, BEAD_MM = 5;
  function finishedSize(cols, rows, kind) {
    var mm = kind === "bead" ? BEAD_MM : STUD_MM;
    return { wCm: cols * mm / 10, hCm: rows * mm / 10, wIn: cols * mm / 25.4, hIn: rows * mm / 25.4 };
  }

  var api = { PALETTES: PALETTES, prepPalette: prepPalette, adjust: adjust, quantize: quantize, countPieces: countPieces, mapWithLimit: mapWithLimit,
    legend: legend, sectionsOf: sectionsOf, patternCsv: patternCsv, countsCsv: countsCsv, finishedSize: finishedSize, rgbToLab: rgbToLab, nearest: nearest };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BrickMosaic = api;
})(typeof window !== "undefined" ? window : globalThis);
