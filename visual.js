/* Figura interativa do BTU Claro — degraus comerciais de capacidade. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 144') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };

  function draw(d) {
    var r = d && d.r;
    var tiers = (r && r.total > 24000) ? [18000, 24000, 30000, 36000, 48000, 60000] : [7500, 9000, 12000, 18000, 24000, 30000];
    var maxT = tiers[tiers.length - 1];
    var slot = 480 / tiers.length, w = 54, s = '';
    tiers.forEach(function (t, i) {
      var h = 24 + (t / maxT) * 76;
      var x = i * slot + (slot - w) / 2;
      var y = 114 - h;
      var isRec = r && r.rec === t;
      var cls = !r ? 'fg' : (isRec ? 'f1' : (t < r.total ? 'fl' : 'fs'));
      s += R(x, y, w, h, cls, 8);
      var lbl = (t >= 10000 ? (t / 1000) : (t / 1000).toFixed(1).replace('.', ',')) + 'k';
      s += X(x + w / 2, 134, lbl, isRec ? 'd' : '', 'middle');
      if (isRec) s += X(x + w / 2, y - 8, 'ideal', 'd', 'middle');
    });
    if (r) {
      var lineY = 114 - Math.min(100, 24 + (r.total / maxT) * 76);
      s += '<line x1="6" x2="474" y1="' + lineY.toFixed(1) + '" y2="' + lineY.toFixed(1) + '" class="sg" stroke-width="2" stroke-dasharray="5 4"/>';
    }
    fig(s, '480 144');
  }

  Kit.onCalc(draw);
})();
