/** SPDX-License-Identifier: AGPL-3.0-only */
/**
 * Questionnaire d'orientation — recommande un type de coopérative permis par la
 * loi du territoire. Tables : window.MutuaOrientation (généré depuis les feuilles).
 */
(function (global) {
  'use strict';
  function data() { return global.MutuaOrientation || null; }
  function leafOf(jur) { var d = data(); return d && d.leaves ? d.leaves[String(jur || '').toLowerCase()] || null : null; }
  function textFor(jur, lang) {
    var d = data(), leaf = leafOf(jur);
    if (!d || !leaf) return null;
    var pick = function (l) { return (leaf.text && leaf.text[l]) || (leaf.langs.indexOf(l) >= 0 && d.text[l]) || null; };
    // Langue de l'interface sans texte dans la feuille : dictionnaire intégré du Studio (assets/i18n/<l>.js).
    var studio = (global.MutuaOrientationI18n || {})[lang] || null;
    return pick(lang) || studio || pick('en') || pick('fr');
  }
  function rulesFor(jur) {
    var d = data(), leaf = leafOf(jur);
    var irs = {};
    leaf.types.forEach(function (t) { irs[t.ir] = 1; });
    var src = leaf.rules || d.rules, out = {};
    leaf.questions.forEach(function (q) {
      out[q] = {};
      Object.keys(src[q] || {}).forEach(function (o) {
        out[q][o] = {};
        Object.keys(src[q][o]).forEach(function (ir) { if (irs[ir]) out[q][o][ir] = src[q][o][ir]; });
      });
    });
    return out;
  }
  /** answers: {question: option} → [{id, ir, score}] trié, meilleur d'abord. */
  function score(jur, answers) {
    var leaf = leafOf(jur);
    if (!leaf) return [];
    var rules = rulesFor(jur), pts = {};
    leaf.types.forEach(function (t) { pts[t.ir] = 0; });
    Object.keys(answers || {}).forEach(function (q) {
      var w = rules[q] && rules[q][answers[q]];
      if (w) Object.keys(w).forEach(function (ir) { pts[ir] += w[ir]; });
    });
    return leaf.types.map(function (t, i) { return { id: t.id, ir: t.ir, score: pts[t.ir], order: i }; })
      .sort(function (a, b) { return b.score - a.score || a.order - b.order; });
  }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }

  /** opts: {jur, lang, labelOf(id), onPick(id), goLabel?, goHref(id)?} */
  function mount(host, opts) {
    var leaf = leafOf(opts.jur), t = textFor(opts.jur, opts.lang);
    host.innerHTML = '';
    if (!leaf || !t) { host.hidden = true; return null; }
    host.hidden = false;
    var box = el('details', 'orientation');
    box.id = 'orientation';
    var sum = el('summary', 'orientation__summary', opts.title || t.ui.title);
    box.appendChild(sum);
    var form = el('form', 'orientation__form');
    form.noValidate = true;
    form.appendChild(el('p', 'orientation__intro', t.ui.intro));
    // Question de portée (ex. Espagne : une seule communauté autonome → sa propre loi et sa fiche).
    var scope = leaf.scope && leaf.scope.text
      ? { def: leaf.scope, t: leaf.scope.text[opts.lang] || leaf.scope.text[String(opts.lang || '').split('-')[0]] || leaf.scope.text.en }
      : null;
    var scopeNote = null;
    if (scope && scope.t) {
      var sfs = el('fieldset', 'orientation__scope');
      sfs.dataset.q = 'scope';
      sfs.appendChild(el('legend', 'orientation__label', scope.t.label));
      var targets = {};
      scope.def.redirects.forEach(function (r) { targets[r.option] = r.jur; });
      var sOrder = scope.def.stay.concat(scope.def.redirects.map(function (r) { return r.option; })
        .sort(function (x, y) { return String(scope.t.options[x]).localeCompare(String(scope.t.options[y])); }));
      sOrder.forEach(function (o) {
        var lab = el('label', 'orientation__opt');
        var r = document.createElement('input');
        r.type = 'radio'; r.name = 'orient-scope'; r.value = o;
        lab.appendChild(r);
        lab.appendChild(el('span', '', scope.t.options[o] || o));
        sfs.appendChild(lab);
      });
      scopeNote = el('div', 'orientation__redirect');
      scopeNote.hidden = true;
      scopeNote.setAttribute('aria-live', 'polite');
      sfs.appendChild(scopeNote);
      sfs.addEventListener('change', function (ev) {
        var o = ev.target && ev.target.value;
        var jur = targets[o];
        scopeNote.innerHTML = '';
        scopeNote.hidden = !jur;
        Array.prototype.forEach.call(form.querySelectorAll('fieldset.orientation__q, .orientation__submit'), function (n) { n.hidden = !!jur; });
        if (!jur) return;
        var name = (scope.t.names && scope.t.names[o]) || o;
        scopeNote.appendChild(el('p', 'orientation__why', String(scope.t.redirect || '').replace('{name}', name)));
        var link = el('a', 'btn btn-primary orientation__redirect-go', String(scope.t.go || '').replace('{name}', name));
        var q = new URLSearchParams(location.search);
        q.set('jur', jur);
        link.href = location.pathname + '?' + q.toString();
        link.dataset.jur = jur;
        scopeNote.appendChild(link);
      });
      form.appendChild(sfs);
    }
    leaf.questions.forEach(function (q) {
      var qt = t.questions[q];
      var fs = el('fieldset', 'orientation__q');
      fs.dataset.q = q;
      fs.appendChild(el('legend', 'orientation__label', qt.label));
      var order = (leaf.options || data().options || {})[q] || Object.keys(qt.options);
      order.forEach(function (o) {
        var lab = el('label', 'orientation__opt');
        var r = document.createElement('input');
        r.type = 'radio'; r.name = 'orient-' + q; r.value = o;
        lab.appendChild(r);
        lab.appendChild(el('span', '', qt.options[o]));
        fs.appendChild(lab);
      });
      form.appendChild(fs);
    });
    var err = el('p', 'orientation__error', t.ui.incomplete);
    err.hidden = true; err.setAttribute('role', 'alert');
    form.appendChild(err);
    var go = el('button', 'btn btn-primary orientation__submit', t.ui.submit);
    go.type = 'submit';
    form.appendChild(go);
    // Aiguillage pur (ex. Australie : aucune option « rester ») : les questions n'apparaissent pas,
    // seule la question de portée mène vers la fiche de l'État ou du territoire.
    if (scope && scope.t && !scope.def.stay.length) {
      Array.prototype.forEach.call(form.querySelectorAll('fieldset.orientation__q, .orientation__submit'), function (n) { n.hidden = true; });
    }
    var out = el('div', 'orientation__result');
    out.setAttribute('aria-live', 'polite');
    out.hidden = true;
    box.appendChild(form);
    box.appendChild(out);
    host.appendChild(box);

    function card(kind, item, primary) {
      var c = el('div', 'orientation__card orientation__card--' + kind);
      c.dataset.type = item.id;
      c.appendChild(el('p', 'orientation__kicker', primary ? t.ui.recommended : t.ui.alternative));
      var name = opts.labelOf(item.id) || item.id;
      c.appendChild(el('p', 'orientation__type', name));
      if (primary) c.appendChild(el('p', 'orientation__why', String(t.why[item.ir] || '').replace('{type}', name)));
      if (opts.goHref) {
        var a = el('a', 'btn ' + (primary ? 'btn-primary' : 'btn-outline') + ' orientation__go', opts.goLabel || t.ui.hubGo);
        a.href = opts.goHref(item.id);
        c.appendChild(a);
      } else if (!primary) {
        var b = el('button', 'btn btn-outline orientation__pick', t.ui.choose);
        b.type = 'button';
        b.addEventListener('click', function () { opts.onPick && opts.onPick(item.id); });
        c.appendChild(b);
      }
      return c;
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var answers = {}, missing = 0;
      leaf.questions.forEach(function (q) {
        var r = form.querySelector('input[name="orient-' + q + '"]:checked');
        if (r) answers[q] = r.value; else missing++;
      });
      err.hidden = !missing;
      if (missing) return;
      var ranked = score(opts.jur, answers);
      if (!ranked.length) return; // aucun type comparable (forme unique) : seule la portée compte
      // Profil travail : une coop de producteurs n'est pas une alternative pertinente.
      var WORK = { worker: 1, worker_shareholder: 1 };
      if (ranked[0] && WORK[ranked[0].ir]) {
        ranked = [ranked[0]].concat(ranked.slice(1).filter(function (r) { return r.ir !== 'producer'; }));
      }
      out.innerHTML = '';
      out.appendChild(card('main', ranked[0], true));
      if (ranked[1]) out.appendChild(card('alt', ranked[1], false));
      var again = el('button', 'btn btn-ghost orientation__restart', t.ui.restart);
      again.type = 'button';
      again.addEventListener('click', function () { form.reset(); out.hidden = true; err.hidden = true; });
      out.appendChild(again);
      out.hidden = false;
      host.dataset.recommended = ranked[0].id;
      if (ranked[1]) host.dataset.alternative = ranked[1].id;
      if (opts.onPick && !opts.goHref) opts.onPick(ranked[0].id);
    });
    return box;
  }
  global.MutuaOrient = { mount: mount, score: score, leafOf: leafOf, textFor: textFor };
})(typeof window !== 'undefined' ? window : globalThis);
