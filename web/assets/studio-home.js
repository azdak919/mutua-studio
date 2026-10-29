/** SPDX-License-Identifier: AGPL-3.0-only */
/**
 * Studio home — peer places + soft depth + official source (no nested anchors).
 */
(async function () {
  'use strict';
  var host = document.getElementById('studio-ready-list');
  if (!host) return;
  var L = function () { return (window.MutuaDesign && MutuaDesign.language) || 'fr'; };
  var T = function (en, frText) { return window.MutuaDesign && MutuaDesign.t ? MutuaDesign.t(en, frText) : frText; };
  var fr = L() === 'fr';
  var FR_NAMES = {
    'gb-sct': 'Écosse', 'gb-ews': 'Angleterre et pays de Galles', 'aus-act': 'Territoire de la capitale australienne',
    'aus-nsw': 'Nouvelle-Galles du Sud', 'aus-nt': 'Territoire du Nord', 'aus-sa': 'Australie-Méridionale', 'aus-tas': 'Tasmanie',
    'aus-wa': 'Australie-Occidentale', 'ca-bc': 'Colombie-Britannique', 'ca-fed': 'Canada (fédéral)', 'ca-nb': 'Nouveau-Brunswick',
    'ca-ns': 'Nouvelle-Écosse', 'ca-pe': 'Île-du-Prince-Édouard', 'ca-nl': 'Terre-Neuve-et-Labrador', 'ca-nt': 'Territoires du Nord-Ouest',
    'us-ca': 'Californie', 'us-nc': 'Caroline du Nord', 'us-sc': 'Caroline du Sud', 'us-dc': 'District de Columbia',
    'us-nd': 'Dakota du Nord', 'us-sd': 'Dakota du Sud', 'us-fl': 'Floride', 'us-ga': 'Géorgie', 'us-hi': 'Hawaï',
    'us-la': 'Louisiane', 'us-nm': 'Nouveau-Mexique', 'us-pa': 'Pennsylvanie', 'us-va': 'Virginie', 'us-wv': 'Virginie-Occidentale',
    'gb-nir': 'Irlande du Nord', 'es-an': 'Andalousie', 'es-cl': 'Castille-et-León', 'es-cm': 'Castille-La Manche', 'es-cn': 'Îles Canaries',
    'es-ct': 'Catalogne', 'es-ib': 'Îles Baléares', 'es-mc': 'Région de Murcie', 'es-md': 'Communauté de Madrid', 'es-nc': 'Navarre',
    'es-pv': 'Pays basque', 'es-vc': 'Communauté valencienne', 'es-ar': 'Aragon', 'es-as': 'Asturies', 'es-cb': 'Cantabrie'
  };
  // Libellés génériques, traduits dans la table de l’accueil (hub.js) pour chaque langue de l’interface.
  function generic(entry) {
    if (entry.id === 'au') return T('African Union', 'Union africaine');
    if (/-fed$/.test(entry.id)) return countryName(entry.country) + ' (' + T('federal', 'fédéral') + ')';
    if (entry.id === 'in-multi') return countryName(entry.country) + ' (' + T('multi-State co-operatives', 'coopératives multi-États') + ')';
    if (entry.id === 'eu-sce') return T('European Cooperative Society (SCE)', 'Société coopérative européenne (SCE)');
    return '';
  }
  var regionNames = null;
  function setNames() { fr = L() === 'fr'; regionNames = null; try { regionNames = new Intl.DisplayNames([L(), 'en'], { type: 'region' }); } catch (_) {} }
  setNames();
  function countryName(code) {
    if (!code || code.length !== 2 || !regionNames) return code || '';
    try { return regionNames.of(code.toUpperCase()) || code; } catch (_) { return code; }
  }
  function placeName(entry) {
    var base = entry.names && (entry.names[L()] || entry.names.en) || entry.id;
    var national = entry.id.indexOf('-') < 0;
    var g = generic(entry);
    if (g) return g;
    if (national) return countryName(entry.country) || String(base).replace(/ \(national\)$/, '');
    if (fr && FR_NAMES[entry.id]) return FR_NAMES[entry.id];
    return String(base).replace(/^Alba \/ /, '');
  }
  try {
    var registry = await MutuaDesign.fetchJson('web/assets/jurisdictions/registry.json');
    var all = registry.jurisdictions || [];
    if (!all.length) {
      host.innerHTML = '<p class="text-sm text-muted-foreground">' + T('No places yet.', 'Aucun territoire pour le moment.') + '</p>';
      return;
    }
    function card(entry) {
      var law = String(entry.law_name || "").replace(/\s*\((verify|to verify|à vérifier)\)\s*$/i, "");
      var placeLine = placeName(entry);
      var cn = countryName(entry.country);
      if (entry.id.indexOf('-') > 0 && cn && placeLine.indexOf(cn) < 0 && entry.country !== 'EU') placeLine += ' · ' + cn;
      var start = 'web/generate.html?jur=' + encodeURIComponent(entry.id);
      var hay = (placeLine + ' ' + law + ' ' + entry.id).toLowerCase();
      if (entry.publication && entry.publication.visible_in_studio === false) {
        var whyLang = entry.soon_reason ? (entry.soon_reason[L()] ? L() : 'en') : '';
        var why = whyLang ? entry.soon_reason[whyLang] : '';
        return '<div class="flex flex-col gap-1 rounded-xl border border-dashed p-4 text-sm" data-hay="' + MutuaDesign.escapeHtml(hay) + '">' +
          '<span class="font-medium">' + MutuaDesign.escapeHtml(placeLine) + '</span>' +
          '<span class="text-muted-foreground" dir="auto">' + T('Coming soon', 'Bientôt') + (why ? ' — <span lang="' + whyLang + '">' + MutuaDesign.escapeHtml(why) + '</span>' : '') + '</span></div>';
      }
      return '<a class="group flex min-w-0 items-center justify-between gap-3 rounded-xl border bg-card p-4 no-underline transition-colors hover:border-primary/50 hover:bg-accent/40" href="' + start + '" data-hay="' + MutuaDesign.escapeHtml(hay) + '">' +
        '<span class="flex min-w-0 flex-col gap-0.5"><span class="font-medium">' + MutuaDesign.escapeHtml(placeLine) + '</span>' +
        (law ? '<span class="truncate text-sm text-muted-foreground" dir="auto">' + MutuaDesign.escapeHtml(law) + '</span>' : '') + '</span>' +
        '<span class="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true">' + (document.documentElement.dir === 'rtl' ? '←' : '→') + '</span></a>';
    }
    var filter = document.getElementById('place-filter');
    function applyFilter() {
      var q = filter ? filter.value.trim().toLowerCase() : '';
      Array.prototype.forEach.call(host.children, function (el) {
        el.hidden = q && (el.getAttribute('data-hay') || '').indexOf(q) < 0;
      });
    }
    function render() {
      setNames();
      var places = all.slice().sort(function (a, b) { return String(placeName(a)).localeCompare(String(placeName(b)), L()); });
      host.innerHTML = places.map(card).join('');
      applyFilter();
    }
    render();
    if (filter) filter.addEventListener('input', applyFilter);
    document.addEventListener('mutua:locale', render);
  } catch (_) {
    host.innerHTML = '<p class="text-sm text-destructive">' + T('List unavailable. Please try again shortly.', 'Liste indisponible. Réessayez dans un instant.') + '</p>';
  }
})();
