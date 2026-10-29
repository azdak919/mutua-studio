/** SPDX-License-Identifier: AGPL-3.0-only */
/**
 * Studio home — peer places + soft depth + official source (no nested anchors).
 */
(async function () {
  'use strict';
  var host = document.getElementById('studio-ready-list');
  if (!host) return;
  var fr = !((document.documentElement.lang || 'fr').indexOf('en') === 0);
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
      var country = entry.country || '';
      var placeLine = name;
      if (country && country.length <= 3) {
        placeLine = name + (country ? ' · ' + country : '');
      } else if (country && String(name).indexOf(country) < 0) {
        placeLine = name + ' · ' + country;
      }
      var ds = (entry.pack && entry.pack.depth_signal) || {};
      var depth = ds.label === 'enriched'
        ? (fr ? 'Données locales' : 'Local data')
        : (fr ? 'Structure de base' : 'Base structure');
      var src = entry.source_url || '';
      var start = 'web/generate.html?jur=' + encodeURIComponent(entry.id);
      if (entry.publication && entry.publication.visible_in_studio === false) {
        var why = entry.soon_reason ? (fr ? entry.soon_reason.fr : entry.soon_reason.en) : '';
        return '<article class="m-card m-card--soon">' +
          '<h3 style="margin:0">' + MutuaDesign.escapeHtml(placeLine) + '</h3>' +
          '<p class="m-hint"><strong>' + (fr ? 'Bientôt' : 'Coming soon') + '</strong>' +
          (why ? ' — ' + MutuaDesign.escapeHtml(why) : '') + '</p></article>';
      }
      return '<article class="m-card">' +
        '<h3 style="margin:0">' + MutuaDesign.escapeHtml(placeLine) + '</h3>' +
        (law ? '<p class="m-card__meta">' + MutuaDesign.escapeHtml(law) + '</p>' : '') +
        '<p class="m-hint">' + MutuaDesign.escapeHtml(depth) + '</p>' +
        '<div class="m-actions" style="margin-top:0.75rem">' +
        '<a class="m-button" href="' + start + '">' + (fr ? 'Commencer' : 'Start') + '</a>' +
        (src
          ? '<a class="m-button m-button--quiet" href="' + MutuaDesign.escapeHtml(src) +
            '" rel="noopener" target="_blank">' + (fr ? 'Source officielle ↗' : 'Official source ↗') + '</a>'
          : '') +
        '</div></article>';
    }).join('');
  } catch (_) {
    host.innerHTML = '<div class="m-alert m-alert--danger"><h3>Catalogue indisponible</h3>' +
      '<p>Réessayez ou consultez <a href="https://azdak919.github.io/mutua/atlas.html">l’Atlas</a>.</p></div>';
  }
})();
