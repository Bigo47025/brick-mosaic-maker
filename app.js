// Brick Mosaic Maker: connects the page to bricks.js. Everything runs in the browser.
(function () {
  "use strict";
  var B = window.BrickMosaic;
  var $ = function (id) { return document.getElementById(id); };
  var state = { img: null, name: "mosaic", result: null, legend: null };
  var fmtInt = function (n) { return n.toLocaleString("en-US"); };

  // fill the palette menu
  Object.keys(B.PALETTES).forEach(function (k) {
    var o = document.createElement("option"); o.value = k; o.textContent = B.PALETTES[k].label; $("palette").appendChild(o);
  });
  function kind() { return document.querySelector("input[name=kind]:checked").value; }
  function setDefaultPalette() { $("palette").value = kind() === "bead" ? "bead" : "brick"; }

  function dims() {
    var cols = +$("cols").value, img = state.img, w = img.naturalWidth, h = img.naturalHeight;
    var ratio = $("square").checked ? 1 : h / w;
    return { cols: cols, rows: Math.max(8, Math.min(200, Math.round(cols * ratio))) };
  }

  function pixels(cols, rows) {
    var img = state.img, sw = img.naturalWidth, sh = img.naturalHeight, target = cols / rows, cw = sw, ch = sh;
    if (sw / sh > target) cw = sh * target; else ch = sw / target;
    var big = document.createElement("canvas"); big.width = cols * 4; big.height = rows * 4;
    var bg = big.getContext("2d", { willReadFrequently: true }); bg.imageSmoothingQuality = "high";
    bg.drawImage(img, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, big.width, big.height);
    var sm = document.createElement("canvas"); sm.width = cols; sm.height = rows;
    var sg = sm.getContext("2d", { willReadFrequently: true }); sg.imageSmoothingQuality = "high";
    sg.drawImage(big, 0, 0, cols, rows);
    return sg.getImageData(0, 0, cols, rows).data;
  }

  function drawPiece(g, x, y, S, color, k) {
    if (k === "bead") {
      g.fillStyle = "#f2efe8"; g.fillRect(x, y, S, S);
      g.fillStyle = color; g.beginPath(); g.arc(x + S / 2, y + S / 2, S * 0.46, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.arc(x + S * 0.4, y + S * 0.38, S * 0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f2efe8"; g.beginPath(); g.arc(x + S / 2, y + S / 2, S * 0.14, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = color; g.fillRect(x, y, S, S);
      g.strokeStyle = "rgba(0,0,0,.28)"; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, S - 1, S - 1);
      var cx = x + S / 2, cy = y + S / 2, r = S * 0.3;
      g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.arc(cx + S * 0.04, cy + S * 0.06, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = color; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(cx - r * 0.3, cy - r * 0.3, r * 0.45, 0, Math.PI * 2); g.fill();
    }
  }

  function render() {
    if (!state.img) return;
    var d = dims(), k = kind(), colors = B.PALETTES[$("palette").value].colors;
    $("maxColors").max = colors.length; if (+$("maxColors").value > colors.length) $("maxColors").value = colors.length;
    $("colsOut").textContent = d.cols; $("maxOut").textContent = $("maxColors").value; $("satOut").textContent = $("sat").value; $("conOut").textContent = $("con").value;
    $("gridInfo").textContent = d.cols + " × " + d.rows + " = " + fmtInt(d.cols * d.rows) + " pieces";

    var px = B.adjust(pixels(d.cols, d.rows), { saturation: +$("sat").value / 100, contrast: +$("con").value / 100 });
    var res = B.mapWithLimit(px, d.cols, d.rows, colors, +$("maxColors").value, $("dither").checked);
    var leg = B.legend(res.pal, res.stats);
    state.result = { cols: d.cols, rows: d.rows, grid: res.grid, pal: res.pal, stats: res.stats, kind: k }; state.legend = leg;

    var S = Math.max(6, Math.min(20, Math.floor(900 / d.cols))), cv = $("preview");
    cv.width = d.cols * S; cv.height = d.rows * S;
    var g = cv.getContext("2d"); g.fillStyle = "#f2efe8"; g.fillRect(0, 0, cv.width, cv.height);
    for (var y = 0; y < d.rows; y++) for (var x = 0; x < d.cols; x++) drawPiece(g, x * S, y * S, S, res.pal[res.grid[y][x]].hex, k);
    cv.parentElement.parentElement.classList.add("has");
    showStats(); buildPattern();
  }

  function showStats() {
    var r = state.result, leg = state.legend, sz = B.finishedSize(r.cols, r.rows, r.kind);
    $("results").hidden = false;
    $("sTotal").textContent = fmtInt(r.stats.total); $("sColors").textContent = r.stats.used + " colors used";
    $("sSize").textContent = sz.wCm.toFixed(1) + " × " + sz.hCm.toFixed(1) + " cm";
    $("sSizeIn").textContent = sz.wIn.toFixed(1) + " × " + sz.hIn.toFixed(1) + " in (" + (r.kind === "bead" ? "5 mm beads" : "8 mm stud spacing") + ")";
    var per = r.kind === "bead" ? 29 : 32, bx = Math.ceil(r.cols / per), by = Math.ceil(r.rows / per);
    $("boardTitle").textContent = r.kind === "bead" ? "Pegboards (29 × 29)" : "Baseplates (32 × 32)";
    $("sBoards").textContent = bx * by; $("sBoardsNote").textContent = bx + " across × " + by + " down";
    var h = "<tr><th>Symbol</th><th>Color</th><th>Pieces</th><th>Share</th></tr>";
    leg.items.forEach(function (it) {
      h += "<tr><td class=\"sym\">" + it.symbol + "</td><td><span class=\"sw\" style=\"background:" + it.hex + "\"></span> " + it.name + "</td><td>" + fmtInt(it.count) + "</td><td>" + (100 * it.count / r.stats.total).toFixed(1) + "%</td></tr>";
    });
    h += "<tr><td></td><td><b>Total</b></td><td><b>" + fmtInt(r.stats.total) + "</b></td><td></td></tr>";
    $("countTable").innerHTML = h;
  }

  function tint(hex) { var c = B.prepPalette([{ name: "", hex: hex }])[0].rgb; return "rgb(" + c.map(function (v) { return Math.round(v + (255 - v) * 0.55); }).join(",") + ")"; }

  function buildPattern() {
    var r = state.result, leg = state.legend, secs = B.sectionsOf(r.cols, r.rows, 16), out = "";
    var legendHtml = "<div class=\"legend\">" + leg.items.map(function (it) {
      return "<div><b>" + it.symbol + "</b><span class=\"sw\" style=\"background:" + it.hex + "\"></span>" + it.name + " × " + fmtInt(it.count) + "</div>";
    }).join("") + "</div>";
    out += "<div class=\"page\"><h4>Overview: " + r.cols + " × " + r.rows + " pieces, " + r.stats.used + " colors, " + secs.length + " section(s)</h4>" + legendHtml + "</div>";
    secs.forEach(function (s, n) {
      var t = "<table class=\"grid\"><tr><th></th>";
      for (var x = s.x0; x < s.x1; x++) t += "<th>" + (x + 1) + "</th>";
      t += "</tr>";
      for (var y = s.y0; y < s.y1; y++) {
        t += "<tr><th>" + (y + 1) + "</th>";
        for (var x2 = s.x0; x2 < s.x1; x2++) {
          var i = r.grid[y][x2], cls = ((x2 + 1) % 5 === 0 ? "five-r " : "") + ((y + 1) % 5 === 0 ? "five-b" : "");
          t += "<td class=\"" + cls + "\" style=\"background:" + tint(r.pal[i].hex) + "\">" + leg.symbolFor[i] + "</td>";
        }
        t += "</tr>";
      }
      out += "<div class=\"page\"><h4>Section " + (n + 1) + " of " + secs.length + ": columns " + (s.x0 + 1) + "-" + s.x1 + ", rows " + (s.y0 + 1) + "-" + s.y1 + "</h4>" + t + "</table>" + legendHtml + "</div>";
    });
    $("patternPages").innerHTML = out; $("patternWrap").hidden = false;
  }

  function loadUrl(url, name) {
    var img = new Image(); img.onload = function () { state.img = img; state.name = name; render(); };
    img.onerror = function () { alert("Could not load that image."); }; img.src = url;
  }
  function loadFile(f) { if (f) loadUrl(URL.createObjectURL(f), f.name.replace(/\.[^.]+$/, "") || "mosaic"); }
  function download(name, blob) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  $("file").addEventListener("change", function (e) { loadFile(e.target.files[0]); });
  var drop = $("drop");
  ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
  drop.addEventListener("drop", function (e) { loadFile(e.dataTransfer.files[0]); });
  $("samples").addEventListener("click", function (e) { var b = e.target.closest("button[data-src]"); if (b) loadUrl(b.dataset.src, b.dataset.src.split("/").pop().replace(/\.[^.]+$/, "")); });
  document.querySelectorAll("input[name=kind]").forEach(function (el) { el.addEventListener("change", function () { setDefaultPalette(); render(); }); });
  ["cols", "square", "palette", "maxColors", "sat", "con", "dither"].forEach(function (id) { $(id).addEventListener("input", render); });
  $("dlPng").addEventListener("click", function () { if (state.result) $("preview").toBlob(function (b) { download(state.name + "_pattern.png", b); }); });
  $("dlPattern").addEventListener("click", function () { if (state.result) download(state.name + "_pattern.csv", new Blob([B.patternCsv(state.result.grid, state.result.pal, state.legend)], { type: "text/csv" })); });
  $("dlCounts").addEventListener("click", function () { if (state.result) download(state.name + "_counts.csv", new Blob([B.countsCsv(state.legend)], { type: "text/csv" })); });
  $("printBtn").addEventListener("click", function () { if (state.result) window.print(); });

  setDefaultPalette();
  window.__brick = { state: state, render: render };
})();
