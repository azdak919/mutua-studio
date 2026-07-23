/** SPDX-License-Identifier: AGPL-3.0-only */
/**
 * Studio home — every jurisdiction is a peer. Grades stay in data for bots only.
 */
(async function () {
  'use strict';
  var host = document.getElementById('studio-ready-list');
  if (!host) return;
  try {
    var registry = await MutuaDesign.fetchJson('web/assets/jurisdictions/registry.json');
    var places = (registry.jurisdictions || []).slice().sort(function (a, b) {
      var na = (a.names && (a.names.fr || a.names.en)) || a.id;
      var nb = (b.names && (b.names.fr || b.names.en)) || b.id;
      return String(na).localeCompare(String(nb), 'fr');
    });
    if (!places.length) {
      host.innerHTML = '<div class="m-alert">Aucun territoire dans le catalogue pour le moment.</div>';
      return;
    }
    host.innerHTML = places.map(function (entry) {
      var name = entry.names && (entry.names.fr || entry.names.en) || entry.id;
      var law = entry.law_name || '';
      return '<a class="m-card m-card--action" href="web/generate.html?jur=' + encodeURIComponent(entry.id) + '">' +
        '<h3 style="margin:0">' + MutuaDesign.escapeHtml(name) + '</h3>' +
        (law ? '<p class="m-card__meta">' + MutuaDesign.escapeHtml(law) + '</p>' : '') +
        '<span class="m-card__arrow">Commencer →</span></a>';
    }).join('');
  } catch (_) {
    host.innerHTML = '<div class="m-alert m-alert--danger"><h3>Catalogue indisponible</h3>' +
      '<p>Réessayez ou consultez <a href="https://azdak919.github.io/mutua/atlas.html">l’Atlas</a>.</p></div>';
  }
})();
