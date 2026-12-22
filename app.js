/* BTU Claro 2.0.0 — 100% client-side, zero localStorage. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var nf = function (n, d) { return n.toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 0 : d }); };
  var TIERS = [7500, 9000, 12000, 18000, 22000, 24000, 30000, 36000, 48000, 60000];

  function parseNum(v) {
    if (v == null) return null;
    var s = String(v).trim().replace(/\s/g, '');
    if (!s) return null;
    if (s.indexOf(',') !== -1 && s.indexOf('.') !== -1) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    var n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function setMode(m) {
    var ok = (m === 'medidas') ? 'medidas' : 'area';
    if ($('modo').value !== ok) $('modo').value = ok;
    $('sec-area').hidden = (ok !== 'area');
    $('sec-medidas').hidden = (ok !== 'medidas');
    calc();
  }

  function renderEmpty(note) {
    $('resultado').innerHTML = '<h2 class="ans-label">Resultado — Capacidade estimada</h2><p class="ans-note">' + note + '</p>';
    Kit.show({ r: null });
  }

  function calc() {
    ['a-m2', 'm-larg', 'm-comp', 'pessoas', 'aparelhos'].forEach(function (id) { Kit.error($(id), ''); });
    var mode = $('modo').value;
    var area = null;
    var bad = false;

    if (mode === 'area') {
      area = parseNum($('a-m2').value);
      if (area === null) return renderEmpty('Informe a área do ambiente em m² para calcular os BTUs recomendados.');
      if (isNaN(area) || area <= 0 || area > 500) { Kit.error($('a-m2'), 'Informe uma área entre 1 e 500 m².'); bad = true; }
    } else {
      var l = parseNum($('m-larg').value);
      var c = parseNum($('m-comp').value);
      if (l === null || c === null) return renderEmpty('Informe largura e comprimento em metros para calcular a área e os BTUs.');
      if (isNaN(l) || l <= 0 || l > 50) { Kit.error($('m-larg'), 'Informe uma largura válida (m).'); bad = true; }
      if (isNaN(c) || c <= 0 || c > 50) { Kit.error($('m-comp'), 'Informe um comprimento válido (m).'); bad = true; }
      if (!bad) area = l * c;
    }

    var pessoas = parseNum($('pessoas').value);
    var aparelhos = parseNum($('aparelhos').value);
    if (pessoas === null) pessoas = 1;
    if (aparelhos === null) aparelhos = 0;

    if (isNaN(pessoas) || pessoas < 1 || pessoas > 100) { Kit.error($('pessoas'), 'Informe pelo menos 1 pessoa.'); bad = true; }
    if (isNaN(aparelhos) || aparelhos < 0 || aparelhos > 50) { Kit.error($('aparelhos'), 'Informe 0 ou mais aparelhos.'); bad = true; }
    if (bad) return renderEmpty('Corrija os campos destacados para ver a recomendação.');

    var isSol = $('sol').value === 'sol';
    var taxa = isSol ? 800 : 600;
    var btuArea = Math.round(area * taxa);
    var btuPessoas = Math.round(Math.max(0, Math.floor(pessoas) - 1) * taxa);
    var btuAparelhos = Math.round(Math.floor(aparelhos) * 600);
    var total = btuArea + btuPessoas + btuAparelhos;

    var rec = null;
    for (var i = 0; i < TIERS.length; i++) {
      if (TIERS[i] >= total) { rec = TIERS[i]; break; }
    }
    var recLabel = rec ? nf(rec) + ' BTU/h' : 'Acima de 60.000 BTU/h';
    var folga = rec ? ((rec - total) / total) * 100 : 0;
    var subTxt = rec
      ? 'Demanda estimada de <strong>' + nf(total) + ' BTU/h</strong> para ' + nf(area, 1) + ' m² (' + (isSol ? 'sol da tarde' : 'sombra/manhã') + '). Folga comercial de ' + nf(folga, 0) + '%.'
      : 'Demanda estimada de <strong>' + nf(total) + ' BTU/h</strong> para ' + nf(area, 1) + ' m². Considere dois aparelhos ou projeto técnico.';

    $('resultado').innerHTML =
      '<h2 class="ans-label">Capacidade comercial recomendada</h2>' +
      '<p class="ans-big" data-peek-value="Recomendado">' + recLabel + '</p>' +
      '<p class="ans-sub">' + subTxt + '</p>' +
      '<div class="res-grid">' +
        '<div class="res-tile"><span>Base da área (' + nf(area, 1) + ' m²)</span><strong>' + nf(btuArea) + ' BTU/h</strong></div>' +
        '<div class="res-tile"><span>Pessoas extras (' + Math.max(0, Math.floor(pessoas) - 1) + ')</span><strong>+' + nf(btuPessoas) + ' BTU/h</strong></div>' +
        '<div class="res-tile"><span>Eletrônicos (' + Math.floor(aparelhos) + ')</span><strong>+' + nf(btuAparelhos) + ' BTU/h</strong></div>' +
        '<div class="res-tile"><span>Total calculado</span><strong>' + nf(total) + ' BTU/h</strong></div>' +
      '</div>';

    Kit.show({ r: { total: total, rec: rec || 60000, area: area, isSol: isSol } });
  }

  function loadExample() {
    if ($('modo').value === 'area') {
      $('a-m2').value = '15';
      $('sol').value = 'sol';
      $('pessoas').value = '2';
      $('aparelhos').value = '1';
    } else {
      $('m-larg').value = '4';
      $('m-comp').value = '5';
      $('sol').value = 'sombra';
      $('pessoas').value = '3';
      $('aparelhos').value = '2';
    }
    calc();
  }

  function clearAll() {
    ['a-m2', 'm-larg', 'm-comp', 'pessoas', 'aparelhos'].forEach(function (id) {
      var el = $(id);
      if (el) { el.value = ''; Kit.error(el, ''); }
    });
    calc();
  }

  function init() {
    $('modo').addEventListener('change', function () { setMode($('modo').value); });
    $('sol').addEventListener('change', calc);
    document.querySelectorAll('ct-field').forEach(function (f) {
      f.addEventListener('input', calc);
      f.addEventListener('change', calc);
    });
    $('btn-exemplo').addEventListener('click', loadExample);
    $('btn-limpar').addEventListener('click', clearAll);

    var h = (location.hash || '').replace('#', '').toLowerCase();
    var p = new URLSearchParams(location.search).get('modo');
    var initial = p || h;
    if (initial === 'medidas') setMode('medidas');
    else calc();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
