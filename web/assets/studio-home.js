/** SPDX-License-Identifier: AGPL-3.0-only */
(async function () {
  'use strict';
  var host = document.getElementById('studio-ready-list');
  try {
    var registry = await MutuaDesign.fetchJson('web/assets/jurisdictions/registry.json');
    var ready = (registry.jurisdictions || []).filter(function (entry) { return entry.pack && entry.pack.readiness && entry.pack.readiness.status === 'ready'; });
    host.innerHTML = ready.map(function (entry) {
      var name = entry.names && (entry.names.fr || entry.names.en) || entry.id;
      return '<a class="m-card m-card--action" href="web/generate.html?jur=' + encodeURIComponent(entry.id) + '"><div class="m-actions"><span class="m-badge m-grade--' + String(entry.grade).toLowerCase() + '">Grade ' + MutuaDesign.escapeHtml(entry.grade) + '</span><span class="m-badge m-status--ready">Studio prêt</span></div><h3 style="margin-top:1rem">' + MutuaDesign.escapeHtml(name) + '</h3><p class="m-card__meta">' + MutuaDesign.escapeHtml(entry.law_name || 'Source locale') + '</p><span class="m-card__arrow">Commencer →</span></a>';
    }).join('') || '<div class="m-alert m-alert--warning">Aucun territoire prêt dans la projection actuelle.</div>';
  } catch (_) { host.innerHTML = '<div class="m-alert m-alert--danger"><h3>Territoires indisponibles</h3><p>Studio ne peut pas charger le catalogue. Réessayez ou consultez Atlas.</p></div>'; }
})();

