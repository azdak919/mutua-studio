/** SPDX-License-Identifier: AGPL-3.0-only
 * SCE (règlement (CE) no 1435/2003) : État membre du siège (art. 8).
 * La feuille porte formOptions.seat_states ; le questionnaire demande le siège
 * (?seat=DE préremplit) et le document cite la loi du siège en plus du règlement.
 */
(function (global) {
  'use strict';
  function jur() { try { return (new URLSearchParams(location.search)).get('jur') || ''; } catch (e) { return ''; } }
  function seatsOf(pack) { return (pack && pack.formOptions && pack.formOptions.seat_states) || null; }
  function urlSeat() { try { return String((new URLSearchParams(location.search)).get('seat') || '').toUpperCase(); } catch (e) { return ''; } }
  function chosen() {
    var el = document.getElementById('sce-seat');
    return String((el && el.value) || urlSeat() || '').toUpperCase();
  }
  /** Siège choisi, avec la loi et les règles sourcées, ou null. */
  function current(pack) {
    var S = seatsOf(pack); if (!S || !S.states) return null;
    var code = chosen(); var st = S.states[code];
    if (!st || !st.ready) return null;
    return Object.assign({ code: code, eu_rules: S.eu_rules || [], eu_source: S._source || null }, st);
  }
  function mount() {
    var pack = (global.MutuaRuntimePacks || {})[jur()];
    var S = seatsOf(pack);
    if (!S || !S.states || document.getElementById('sce-seat')) return !!pack;
    var grid = document.querySelector('#s1 .form-grid');
    if (!grid) return true;
    var fr = /^fr/i.test(document.documentElement.lang || '');
    var wrap = document.createElement('div');
    wrap.innerHTML = '<label class="field-label" for="sce-seat">' + (fr ? 'État membre du siège (art. 8) *' : 'Member State of the registered office (art. 8) *') +
      '</label><select id="sce-seat" required data-url-param="seat" class="form-input input"><option value="">' + (fr ? '— Choisir —' : '— Choose —') + '</option></select>';
    var sel = wrap.querySelector('select');
    Object.keys(S.states).filter(function (k) { return S.states[k] && S.states[k].ready; }).forEach(function (k) {
      var o = document.createElement('option'); o.value = k; o.textContent = (fr ? S.states[k].name_fr : S.states[k].name_en) || k; sel.appendChild(o);
    });
    sel.value = S.states[urlSeat()] && S.states[urlSeat()].ready ? urlSeat() : '';
    sel.addEventListener('change', function () {
      try { var u = new URL(location.href); if (sel.value) u.searchParams.set('seat', sel.value); else u.searchParams.delete('seat'); history.replaceState(null, '', u); } catch (e) {}
    });
    grid.insertBefore(wrap, grid.firstChild);
    return true;
  }
  global.MutuaSceSeat = { current: current, mount: mount };
  if (typeof document !== 'undefined') {
    var tries = 0; var t = setInterval(function () { tries += 1; if (mount() || tries > 100) clearInterval(t); }, 200);
  }
})(typeof window !== 'undefined' ? window : globalThis);
