/** SPDX-License-Identifier: AGPL-3.0-only
 * Espagne : choix de la communauté autonome. Chaque communauté a sa propre loi coopérative ;
 * la loi de l'État (Ley 27/1999, art. 2) ne vaut que pour plusieurs communautés, Ceuta et Melilla.
 * Choisir une communauté recharge le Studio sur sa feuille (?jur=es-xx).
 */
(function (global) {
  'use strict';
  var NAMES = {"es-ct": {"fr": "Catalogne", "en": "Catalonia", "es": "Cataluña"}, "es-pv": {"fr": "Pays basque (Euskadi)", "en": "Basque Country", "es": "País Vasco / Euskadi"}, "es-an": {"fr": "Andalousie", "en": "Andalusia", "es": "Andalucía"}, "es-vc": {"fr": "Communauté valencienne", "en": "Valencian Community", "es": "Comunitat Valenciana"}, "es-ga": {"fr": "Galice", "en": "Galicia", "es": "Galicia"}, "es-ar": {"fr": "Aragon", "en": "Aragon", "es": "Aragón"}, "es-md": {"fr": "Communauté de Madrid", "en": "Community of Madrid", "es": "Comunidad de Madrid"}, "es-as": {"fr": "Asturies", "en": "Asturias", "es": "Principado de Asturias"}, "es-cn": {"fr": "Canaries", "en": "Canary Islands", "es": "Canarias"}, "es-ib": {"fr": "Îles Baléares", "en": "Balearic Islands", "es": "Illes Balears"}, "es-ex": {"fr": "Estrémadure", "en": "Extremadura", "es": "Extremadura"}, "es-cm": {"fr": "Castille-La Manche", "en": "Castile-La Mancha", "es": "Castilla-La Mancha"}, "es-cb": {"fr": "Cantabrie", "en": "Cantabria", "es": "Cantabria"}, "es-mc": {"fr": "Région de Murcie", "en": "Region of Murcia", "es": "Región de Murcia"}, "es-nc": {"fr": "Navarre", "en": "Navarre", "es": "Comunidad Foral de Navarra"}, "es-cl": {"fr": "Castille-et-León", "en": "Castile and León", "es": "Castilla y León"}, "es-ri": {"fr": "La Rioja", "en": "La Rioja", "es": "La Rioja"}};
  function jur() { try { return (new URLSearchParams(location.search)).get('jur') || ''; } catch (e) { return ''; } }
  function mount() {
    var j = jur();
    if (j !== 'es' && !NAMES[j]) return true;
    if (document.getElementById('es-ccaa')) return true;
    var grid = document.querySelector('#s1 .form-grid');
    if (!grid) return false;
    var lang = String(document.documentElement.lang || 'fr').slice(0, 2);
    var k = lang === 'es' ? 'es' : lang === 'fr' ? 'fr' : 'en';
    var label = { fr: 'Communauté autonome de l’activité principale *', es: 'Comunidad autónoma de la actividad principal *', en: 'Autonomous community of main activity *' }[k];
    var several = { fr: 'Plusieurs communautés, Ceuta ou Melilla (loi de l’État, Ley 27/1999)', es: 'Varias comunidades, Ceuta o Melilla (ley estatal, Ley 27/1999)', en: 'Several communities, Ceuta or Melilla (State law, Ley 27/1999)' }[k];
    var wrap = document.createElement('div');
    wrap.innerHTML = '<label class="field-label" for="es-ccaa">' + label + '</label><select id="es-ccaa" class="form-input input"></select>';
    var sel = wrap.querySelector('select');
    var o = document.createElement('option'); o.value = 'es'; o.textContent = several; sel.appendChild(o);
    Object.keys(NAMES).sort(function (a, b) { return NAMES[a][k].localeCompare(NAMES[b][k], k); }).forEach(function (id) {
      var x = document.createElement('option'); x.value = id; x.textContent = NAMES[id][k]; sel.appendChild(x);
    });
    sel.value = j;
    sel.addEventListener('change', function () {
      try { var u = new URL(location.href); u.searchParams.set('jur', sel.value); location.assign(u.toString()); } catch (e) {}
    });
    grid.insertBefore(wrap, grid.firstChild);
    return true;
  }
  /** Catalogne : documents en espagnol par défaut tant que le catalan n'est pas prêt pour les statuts. */
  var langSet = false;
  function preferSpanish() {
    if (langSet || jur() !== 'es-ct') return true;
    var sel = document.getElementById('doc-primary-lang');
    if (!sel || !sel.options.length) return false;
    langSet = true;
    if (sel.value === 'ca' && Array.prototype.some.call(sel.options, function (o) { return o.value === 'es'; })) {
      sel.value = 'es'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return true;
  }
  global.MutuaEsCcaa = { mount: mount, names: NAMES };
  if (typeof document !== 'undefined') {
    var tries = 0; var t = setInterval(function () { tries += 1; var a = mount(), b = preferSpanish(); if ((a && b) || tries > 150) clearInterval(t); }, 200);
  }
})(typeof window !== 'undefined' ? window : globalThis);
