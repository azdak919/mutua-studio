/**
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/** Mutua Studio — journey page boot: wiring between the form, the
 * governance engine, and the export actions. Extracted from
 * generate.html so the page can run under a no-inline-script CSP. */
'use strict';
window.addEventListener('DOMContentLoaded', function () {
  function escText(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  if (window.MutuaGen) {
    MutuaGen.bootGenerator((new URLSearchParams(location.search)).get('jur') || 'ca-qc');
  }
  function refreshMission() {
    var ta = document.getElementById('mission-preview');
    if (!ta || !window.MutuaGen || !MutuaGen.collectData) return;
    try {
      var jur = (new URLSearchParams(location.search)).get('jur') || 'ca-qc';
      var data = MutuaGen.collectData(jur);
      if (data && data.mission) ta.value = data.mission;
    } catch (e) {}
  }
  ['domaine', 'coop-type', 'secteur-scian'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) { el.addEventListener('change', refreshMission); el.addEventListener('input', refreshMission); }
  });

  // Sync explained radio choices → hidden model fields
  function wireRadios(name, apply) {
    document.querySelectorAll('input[name="' + name + '"]').forEach(function (r) {
      r.addEventListener('change', function () {
        if (!r.checked) return;
        apply(r.value);
        document.querySelectorAll('input[name="' + name + '"]').forEach(function (x) {
          var card = x.closest('.choice-card');
          if (card) card.classList.toggle('is-selected', x.checked);
        });
      });
    });
  }
  wireRadios('nb-admin-choice', function (v) {
    var s = document.getElementById('nb-admin');
    if (s) s.value = v;
  });
  wireRadios('mandat-choice', function (v) {
    var s = document.getElementById('mandat-annees');
    if (s) s.value = v;
  });
  wireRadios('stagger-choice', function (v) {
    var c = document.getElementById('gov-staggered');
    if (c) c.checked = v === 'yes';
  });
  wireRadios('env-choice', function (v) {
    var c = document.getElementById('gov-policy-env');
    if (c) c.checked = v === 'yes';
  });

  var chair = document.getElementById('gov-chair-org-label');
  if (chair) {
    chair.addEventListener('input', function () {
      if (window.MutuaGovernanceUI) MutuaGovernanceUI.renderRoleMapping(document.getElementById('gov-role-mapping'));
    });
    if (window.MutuaGovernanceUI) MutuaGovernanceUI.renderRoleMapping(document.getElementById('gov-role-mapping'));
  }
  function runResilienceNow() {
    if (!window.MutuaGovernanceUI || !window.MutuaGovernance) return;
    var model = MutuaGovernanceUI.collectGovernanceFromForm();
    var report = MutuaGovernanceUI.renderResiliencePanel(document.getElementById('gov-resilience-panel'), model);
    window.__mutuaGovReport = report;
    window.__mutuaGovModel = model;
    return report;
  }
  var runBtn = document.getElementById('gov-run-resilience');
  if (runBtn) runBtn.addEventListener('click', runResilienceNow);
  // Auto-run when the resilience step becomes active (less checkbox / button fatigue)
  var resStep = document.getElementById('s10');
  if (resStep && typeof MutationObserver !== 'undefined') {
    var mo = new MutationObserver(function () {
      if (!resStep.hidden && resStep.classList.contains('is-active-step')) runResilienceNow();
    });
    mo.observe(resStep, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  }
  var pdb = document.getElementById('preview-download-btn');
  if (pdb) {
    pdb.addEventListener('click', async function () {
      var master = window.__mutuaMasterDoc || (typeof buildMasterNow === 'function' ? buildMasterNow() : null);
      if (master && window.MutuaMasterDocument && window.JSZip) {
        try { await (window.GovernanceDocumentAssembler || MutuaMasterDocument).downloadOdt(master, window.JSZip); } catch (e) { alert(e.message); }
      } else if (typeof generateCharter === 'function') {
        generateCharter();
      }
      if (typeof closePreview === 'function') closePreview();
    });
  }
  function buildMasterNow() {
    if (!window.MutuaGovernance || !window.MutuaGovernanceUI || !(window.GovernanceDocumentAssembler || window.MutuaMasterDocument)) {
      alert('Moteur de document maître non chargé.');
      return null;
    }
    var model = window.__mutuaGovModel || MutuaGovernanceUI.collectGovernanceFromForm();
    var packMeta = {};
    try {
      var jur = (new URLSearchParams(location.search)).get('jur') || 'ca-qc';
      var pack = (window.MutuaRuntimePacks && MutuaRuntimePacks[jur]) || {};
      window.__mutuaPack = pack;
      packMeta = {
        leafId: pack.leafId || jur,
        packVersion: pack.packVersion || pack.leafVersion || '',
        leafVersion: pack.leafVersion || '',
        contentHash: pack.contentHash || '',
        grade: pack.grade || '',
        specVersion: pack.specVersion || '1.0.0',
        sourceCommit: pack.sourceCommit || '',
        lastVerified: pack.lastVerified || '',
        generatedAt: new Date().toISOString(),
        pageFormat: pack.pageFormat || (pack.document_profile && pack.document_profile.default_page_size) || 'letter',
        masterDocumentTitleTemplate: pack.masterDocumentTitleTemplate,
        document_profile: pack.document_profile || pack.documentProfile || null,
        uiLang: pack.uiLang || pack.lang || pack.langDefault || 'en',
        lang: pack.lang || pack.uiLang || 'en',
        langDefault: pack.langDefault || pack.uiLang || pack.lang || 'en',
        language: pack.uiLang || pack.lang || pack.langDefault || 'en',
        packStatus: pack.status || 'scaffold',
        status: pack.status || 'scaffold',
        officialSource: (pack.law && pack.law.source_url) ||
          (pack.legalSources && pack.legalSources[0] && pack.legalSources[0].url) || '',
        sourceUrl: (pack.law && pack.law.source_url) || '',
        lawName: (pack.law && pack.law.name) ||
          (pack.legalSources && pack.legalSources[0] && pack.legalSources[0].name) || '',
      };
    } catch (e) {}
    if (model && !model.lang) {
      var pl = String((packMeta && (packMeta.langDefault || packMeta.uiLang || packMeta.lang)) || 'en').toLowerCase();
      model.lang = (pl.indexOf('fr') === 0) ? 'fr' : 'en';
    }
    var report = window.__mutuaGovReport || MutuaGovernance.runResilience(model, { lang: model && model.lang });
    window.__mutuaGovModel = model;
    window.__mutuaGovReport = report;
    var modules = MutuaGovernance.buildSeparatedDocuments(model, report, packMeta);
    var packLang = String((packMeta && (packMeta.uiLang || packMeta.lang || packMeta.langDefault)) || document.documentElement.lang || 'en').toLowerCase();
    var lang = packLang.indexOf('fr') === 0 ? 'fr' : 'en';
    var Assembler = window.GovernanceDocumentAssembler || window.MutuaMasterDocument;
    var master = Assembler.assemble(modules, {
      lang: lang,
      documentLanguage: packLang,
      packMeta: packMeta,
      documentProfile: packMeta.document_profile || null,
      model: model,
      documentStatus: 'design_draft',
      documentVersion: '0.1.0-draft',
      pageFormat: packMeta.pageFormat || 'letter',
    });
    window.__mutuaMasterDoc = master;
    var prev = document.getElementById('gov-docs-preview');
    if (prev) {
      prev.innerHTML = '<p><strong>' + escText(master.title || '') + '</strong></p>' +
        '<p class="text-sm text-muted">Document maître unique · ' + (master.blocks || []).length +
        ' sections · statut ' + escText(master.documentStatus || '') +
        ' · territoire ' + escText((master.meta && master.meta.leafId) || '') + '</p>' +
        '<p class="text-sm">Toutes les parties sont assemblées en un seul document.</p>';
    }
    return master;
  }
  var prevBtn = document.getElementById('gov-preview-master');
  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      var master = buildMasterNow();
      if (!master) return;
      var html = (window.GovernanceDocumentAssembler || MutuaMasterDocument).treeToHtml(master);
      var w = window.open('', '_blank');
      if (w) { w.document.write(html); w.document.close(); }
      else {
        var modal = document.getElementById('preview-modal');
        var body = document.getElementById('preview-content');
        if (modal && body) {
          body.innerHTML = html;
          modal.classList.remove('hidden');
          modal.hidden = false;
        }
      }
    });
  }
  var odtBtn = document.getElementById('gov-export-master-odt');
  if (odtBtn) {
    odtBtn.addEventListener('click', async function () {
      var master = buildMasterNow();
      if (!master) return;
      try {
        await (window.GovernanceDocumentAssembler || MutuaMasterDocument).downloadOdt(master, window.JSZip);
        if (window.MutuaUI) MutuaUI.toast('Document maître ODT téléchargé.', 'success');
      } catch (err) {
        alert('Export ODT : ' + err.message);
      }
    });
  }
  var htmlBtn = document.getElementById('gov-export-master-html');
  if (htmlBtn) {
    htmlBtn.addEventListener('click', function () {
      var master = buildMasterNow();
      if (!master) return;
      (window.GovernanceDocumentAssembler || MutuaMasterDocument).downloadHtml(master);
      if (window.MutuaUI) MutuaUI.toast('HTML imprimable téléchargé.', 'success');
    });
  }
  var jsonBtn = document.getElementById('gov-export-json');
  if (jsonBtn) {
    jsonBtn.addEventListener('click', function () {
      var master = buildMasterNow();
      if (!master) return;
      var payload = {
        kind: 'governance-data',
        note: 'Structured project source — not the entrepreneur dossier. Primary deliverable is the single master ODT/HTML.',
        master: { title: master.title, meta: master.meta },
        modules: master.modules,
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'governance-data.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    });
  }

  var s11 = document.getElementById('s11');
  if (s11) {
    var obs = new MutationObserver(function () {
      if (!s11.classList.contains('is-active-step')) return;
      var list = document.getElementById('coherence-list');
      if (!list) return;
      function v(id) {
        var e = document.getElementById(id);
        if (!e) return '—';
        if (e.type === 'checkbox') return e.checked ? 'oui' : 'non';
        return (e.value || '—').toString();
      }
      var items = [
        'Lieu : ' + v('siege-ville') + ', ' + v('region-admin'),
        'Projet : ' + v('coop-name') + ' — ' + v('domaine'),
        'Type : ' + (document.getElementById('coop-type') && document.getElementById('coop-type').selectedOptions[0] ? document.getElementById('coop-type').selectedOptions[0].text : '—'),
        'Conseil : ' + v('nb-admin') + ' · mandat ' + v('mandat-annees') + ' · alterné ' + v('gov-staggered'),
        'Urgence + ratification : ' + v('gov-emergency') + ' / ' + v('gov-emergency-ratify'),
        'Discipline complète : ' + v('gov-discipline-full'),
        'Dissolution (actifs) : ' + v('gov-dissolution-assets')
      ];
      list.innerHTML = items.map(function (x) { return '<li>' + escText(x) + '</li>'; }).join('');
    });
    obs.observe(s11, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  }
  var s12 = document.getElementById('s12');
  if (s12) {
    var finalObserver = new MutationObserver(function () {
      if (s12.classList.contains('is-active-step') && !window.__mutuaMasterDoc) buildMasterNow();
    });
    finalObserver.observe(s12, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  }
});
