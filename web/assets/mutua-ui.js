/**
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/**
 * Mutua UI helpers — theme, toasts, multi-step wizard
 */
(function () {
  const THEME_KEY = 'mutua-theme';

  function systemPrefersDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function getStoredTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (_) { return null; }
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    const resolved = theme === 'system'
      ? (systemPrefersDark() ? 'dark' : 'light')
      : theme;
    root.setAttribute('data-theme', resolved);
    root.classList.toggle('dark', resolved === 'dark');
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', resolved === 'dark' ? 'Light mode' : 'Dark mode');
      btn.dataset.themeState = resolved;
      const icon = btn.querySelector('[data-theme-icon]');
      if (icon) icon.innerHTML = resolved === 'dark' ? '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>' : '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    });
  }

  function initTheme() {
    const stored = getStoredTheme();
    applyTheme(stored || 'system');
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (!getStoredTheme() || getStoredTheme() === 'system') applyTheme('system');
      });
    }
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
        applyTheme(next);
      });
    });
  }

  function ensureToastHost() {
    let host = document.getElementById('toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toast-host';
      host.className = 'toast-host';
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    return host;
  }

  function toast(message, type = 'success', ms = 4200) {
    const host = ensureToastHost();
    const el = document.createElement('div');
    el.className = 'toast toast--' + type;
    el.setAttribute('role', 'status');
    el.innerHTML = '<div>' + message + '</div>';
    host.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, ms);
  }

  function softAlert(message) {
    const isError = /erreur|error|failed|n'a pas/i.test(message);
    const isSuccess = /succès|success|généré|generated/i.test(message);
    toast(message, isError ? 'error' : isSuccess ? 'success' : 'warning');
  }

  function fieldSnapshot(form) {
    const data = {};
    form.querySelectorAll('input[id], select[id], textarea[id]').forEach((field) => {
      if (field.type === 'file' || field.type === 'password') return;
      data[field.id] = field.type === 'checkbox' || field.type === 'radio'
        ? !!field.checked
        : field.value;
    });
    return data;
  }

  function restoreSnapshot(form, data) {
    if (!data || typeof data !== 'object') return false;
    Object.keys(data).forEach((id) => {
      const field = document.getElementById(id);
      if (!field || !form.contains(field)) return;
      // Un paramètre explicite de l'URL (ex. ?seat=NL) l'emporte sur le brouillon enregistré.
      const urlParam = field.dataset && field.dataset.urlParam;
      if (urlParam && new URLSearchParams(location.search).get(urlParam)) return;
      if (field.type === 'checkbox' || field.type === 'radio') field.checked = !!data[id];
      else if (Array.from(field.options || []).some((option) => option.value === data[id]) || !field.options) field.value = data[id];
    });
    return true;
  }

  function summaryValue(id, fallback) {
    const field = document.getElementById(id);
    if (!field) return fallback;
    if (field.tagName === 'SELECT') return field.selectedOptions[0]?.textContent?.trim() || fallback;
    return String(field.value || '').trim() || fallback;
  }

  function updateStudioSummary(form) {
    const list = form._studioSummary;
    if (!list) return;
    const fr = (document.documentElement.lang || 'fr').startsWith('fr');
    // Langues sans « fr » : dictionnaire intégré de l'interface (assets/i18n/<l>.js), sinon anglais.
    const ul = (document.documentElement.lang || 'en').toLowerCase().split('-')[0];
    const dict = (window.MutuaI18n || {})[ul] || {};
    const L = (en, frText, vars) => {
      let s = fr ? frText : (dict[en] || en);
      Object.keys(vars || {}).forEach((k) => { s = s.replace('{' + k + '}', vars[k]); });
      return s;
    };
    const T = form._touched || new Set();
    const ifT = (key, v) => (T.has(key) ? v : '');
    const items = [
      [L('Place', 'Territoire'), document.getElementById('jur-badge')?.textContent || '—'],
      [L('Project', 'Projet'), ifT('coop-name', summaryValue('coop-name', ''))],
      [L('Activity', 'Activité'), ifT('domaine', summaryValue('domaine', ''))],
      [L('Form', 'Forme'), ifT('coop-type', summaryValue('coop-type', ''))],
      [L('Members', 'Membres'), !T.has('membres-choice') ? '' : [
        document.getElementById('membres-travailleurs')?.checked ? L('workers', 'travailleurs') : '',
        document.getElementById('membres-utilisateurs')?.checked ? L('users', 'utilisateurs') : '',
        document.getElementById('membres-soutien')?.checked ? L('support', 'soutien') : '',
      ].filter(Boolean).join(', ')],
      [L('Board', 'Conseil'), form.dataset.boardTouched === '1' ? L('{n} seats', '{n} sièges', { n: (form.querySelector('input[name="nb-admin-choice"]:checked') || {}).value || '' }) : ''],
    ].filter(([, v]) => v && !/^\s*(—|-)?\s*$/.test(String(v)) && !/^—.*—$/.test(String(v).trim()));
    list.innerHTML = items.map(([label, value]) =>
      '<div><dt>' + label + '</dt><dd>' + String(value).replace(/</g, '&lt;') + '</dd></div>'
    ).join('');
  }

  function uiFr() {
    return (document.documentElement.lang || 'en').toLowerCase().indexOf('fr') === 0;
  }

  function enhanceStudioShell(form, steps) {
    if (form.dataset.studioShellReady === '1') return;
    const shell = form.closest('.wizard-shell');
    const toolbar = document.querySelector('.wizard-toolbar');
    const nav = document.querySelector('.wizard-nav');
    if (!shell || !toolbar || !nav) return;

    const fr = uiFr();
    const workspace = document.createElement('div');
    workspace.className = 'studio-workspace';

    const stepPane = document.createElement('details');
    stepPane.className = 'studio-steps';
    stepPane.open = window.innerWidth >= 1100;
    const stepSummary = document.createElement('summary');
    const nSteps = form.querySelectorAll('.wizard-step').length;
    stepSummary.textContent = fr ? ('Voir les ' + nSteps + ' étapes') : ('View the ' + nSteps + ' steps');
    stepPane.appendChild(stepSummary);
    const rail = document.createElement('ol');
    rail.className = 'step-rail';
    steps.forEach((step, index) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + step.id;
      const stepTitle = step.querySelector('h2, h3')?.textContent
        || ((fr ? 'Étape ' : 'Step ') + (index + 1));
      link.innerHTML = '<span class="step-rail__number">' + (index + 1) + '</span><span>' + stepTitle + '</span>';
      item.appendChild(link); rail.appendChild(item);
    });
    stepPane.appendChild(rail);

    const question = document.createElement('section');
    question.className = 'studio-question';
    question.setAttribute('aria-label', fr ? 'Question active' : 'Active question');
    question.appendChild(toolbar); question.appendChild(form); question.appendChild(nav);

    const summaryPane = document.createElement('details');
    summaryPane.className = 'studio-summary';
    summaryPane.open = window.innerWidth >= 1100;
    summaryPane.innerHTML = (fr
      ? '<summary>Résumé du projet</summary>'
        + '<div class="studio-summary__body"><p class="studio-save-state" id="studio-save-state" role="status" hidden></p>'
        + '<dl class="studio-summary-list"></dl></div>'
      : '<summary>Project summary</summary>'
        + '<div class="studio-summary__body"><p class="studio-save-state" id="studio-save-state" role="status" hidden></p>'
        + '<dl class="studio-summary-list"></dl></div>');
    form._studioSummary = summaryPane.querySelector('.studio-summary-list');
    form.addEventListener('change', (e) => { if (e.target && e.target.name === 'nb-admin-choice') form.dataset.boardTouched = '1'; });
    form._touched = form._touched || new Set();
    const mark = (e) => {
      if (!e.isTrusted || !e.target) return;
      if (e.target.id) form._touched.add(e.target.id);
      if (e.target.name) form._touched.add(e.target.name);
      // Choix de forme par carte : le select caché coop-type suit la carte cliquée.
      if (e.target.name && /coop-type|type-choice/.test(e.target.name)) form._touched.add('coop-type');
      updateStudioSummary(form);
    };
    form.addEventListener('input', mark, true);
    form.addEventListener('change', mark, true);

    workspace.appendChild(stepPane); workspace.appendChild(question); workspace.appendChild(summaryPane);
    const modal = document.getElementById('preview-modal');
    shell.insertBefore(workspace, modal || null);
    form.dataset.studioShellReady = '1';

    const jur = new URLSearchParams(location.search).get('jur') || 'ca-qc';
    const storageKey = 'mutua-studio-project:' + jur;
    let restored = false;
    try { restored = restoreSnapshot(form, JSON.parse(localStorage.getItem(storageKey) || 'null')); } catch (_) {}
    if (restored) {
      const state = document.getElementById('studio-save-state');
      if (state) state.textContent = fr ? 'Projet repris sur cet appareil' : 'Project restored on this device';
    }
    let saveTimer = null;
    form.addEventListener('input', () => {
      updateStudioSummary(form);
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        try {
          localStorage.setItem(storageKey, JSON.stringify(fieldSnapshot(form)));
          const state = document.getElementById('studio-save-state');
          if (state) state.textContent = fr ? 'Sauvegardé sur cet appareil' : 'Saved on this device';
        } catch (_) {}
      }, 250);
    });
    form.addEventListener('change', () => updateStudioSummary(form));
    updateStudioSummary(form);
  }

  /**
   * Multi-step wizard: show one .wizard-step (or #s1..#sN section-card) at a time.
   * Expects optional #wizard-prev, #wizard-next, #wizard-step-label, #progress-bar, #progress-text
   */
  function initWizard(options) {
    const opts = options || {};
    const form = document.getElementById(opts.formId || 'survey-form');
    if (!form) return null;
    if (form.dataset.wizardReady === '1') return form._wizardApi || null;

    let steps = Array.from(form.querySelectorAll('.wizard-step'));
    if (!steps.length) {
      steps = Array.from(form.querySelectorAll('.section-card, .section.section-card, [id^="s"]'))
        .filter((el) => /^s\d+$/.test(el.id));
    }
    if (!steps.length) {
      steps = Array.from(form.children).filter((el) => el.classList && (el.classList.contains('section') || el.classList.contains('section-card')));
    }
    if (steps.length < 2) return null;

    steps.forEach((s) => s.classList.add('wizard-step'));
    enhanceStudioShell(form, steps);

    let index = 0;
    const prevBtn = document.getElementById('wizard-prev');
    const nextBtn = document.getElementById('wizard-next');
    const labelEl = document.getElementById('wizard-step-label');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const feedback = document.getElementById('wizard-feedback');
    // Re-read language each render so territory mode / locale toggle stay in sync
    function isFr() { return uiFr(); }

    // Hide sticky generate actions until last step
    const sticky = form.querySelector('.generator-sticky-actions');

    function titles() {
      return steps.map((s, i) => {
        const h = s.querySelector('h2, h3');
        return h ? h.textContent.trim() : (isFr() ? 'Étape ' : 'Step ') + (i + 1);
      });
    }

    function validateStep(stepEl) {
      // Explained radio groups: require one selection when present
      const groups = {};
      stepEl.querySelectorAll('input[type="radio"]').forEach(function (r) {
        if (r.disabled || r.hidden) return;
        // Questionnaire d'orientation (« Je ne sais pas quel type choisir ») : aide facultative, jamais
        // exigée ; et une question repliée dans un <details> fermé n'est pas visible.
        if (r.closest && (r.closest('#orientation, .orientation') || r.closest('details:not([open])'))) return;
        if (!groups[r.name]) groups[r.name] = [];
        groups[r.name].push(r);
      });
      for (const name of Object.keys(groups)) {
        const radios = groups[name];
        const visible = radios.some(function (r) {
          return r.offsetParent !== null || (r.closest && r.closest('.choice-list') && !r.closest('[hidden]'));
        });
        if (!visible) continue;
        if (!radios.some(function (r) { return r.checked; })) {
          if (feedback) {
            feedback.hidden = false;
            feedback.dataset.kind = 'user-error';
            feedback.textContent = isFr()
              ? 'Choisissez une option pour continuer.'
              : 'Please choose an option to continue.';
          }
          radios[0].focus();
          return false;
        }
      }
      const fields = stepEl.querySelectorAll('input, select, textarea');
      for (const f of fields) {
        if (f.disabled || f.type === 'hidden' || f.type === 'radio') continue;
        // Skip visually hidden model fields driven by choice cards
        if (f.offsetParent === null) continue;
        if (typeof f.checkValidity === 'function' && !f.checkValidity()) {
          const label = stepEl.querySelector('label[for="' + f.id + '"]');
          if (feedback) {
            feedback.hidden = false;
            feedback.dataset.kind = 'user-error';
            feedback.textContent = isFr()
              ? 'Champ à compléter : ' + ((label && label.textContent) || f.name || f.id) + '.'
              : 'Please complete: ' + ((label && label.textContent) || f.name || f.id) + '.';
          }
          f.reportValidity();
          return false;
        }
      }
      // Hidden coop-type select still needs a value when choices exist
      const typeSel = stepEl.querySelector('#coop-type');
      if (typeSel && stepEl.querySelector('#coop-type-choices') && !typeSel.value) {
        if (feedback) {
          feedback.hidden = false;
          feedback.dataset.kind = 'user-error';
          feedback.textContent = isFr()
            ? 'Choisissez le type de coopérative pour continuer.'
            : 'Choose a co-operative type to continue.';
        }
        return false;
      }
      if (feedback) {
        feedback.hidden = true;
        feedback.textContent = '';
        delete feedback.dataset.kind;
      }
      return true;
    }

    function render(moveFocus) {
      steps.forEach((s, i) => {
        const on = i === index;
        s.classList.toggle('is-active-step', on);
        s.hidden = !on;
        s.style.display = on ? '' : 'none';
      });

      const t = titles();
      const frNow = isFr();
      if (labelEl) {
        labelEl.textContent = frNow
          ? ('Étape ' + (index + 1) + ' sur ' + steps.length + ' — ' + t[index])
          : ('Step ' + (index + 1) + ' of ' + steps.length + ' — ' + t[index]);
      }
      if (progressBar) {
        const pct = Math.round(((index + 1) / steps.length) * 100);
        // La largeur suit l'étape (le CSS n'utilise pas --progress ; la largeur fixe de 8 % restait figée).
        progressBar.style.setProperty('--progress', pct + '%');
        progressBar.style.width = pct + '%';
        const track = progressBar.parentElement;
        if (track) {
          track.setAttribute('aria-valuenow', String(index + 1));
          track.setAttribute('aria-valuemax', String(steps.length));
          track.setAttribute('aria-valuetext', (frNow ? 'Étape ' : 'Step ') + (index + 1) + ' / ' + steps.length);
        }
      }
      if (progressText) {
        progressText.textContent = (index + 1) + ' / ' + steps.length;
      }

      if (prevBtn) {
        prevBtn.disabled = index === 0;
        prevBtn.hidden = false;
        prevBtn.textContent = frNow ? 'Retour' : 'Back';
      }
      if (nextBtn) {
        const last = index === steps.length - 1;
        nextBtn.hidden = last;
        nextBtn.textContent = frNow ? 'Continuer →' : 'Continue →';
      }
      if (sticky) {
        sticky.style.display = index === steps.length - 1 ? 'flex' : 'none';
      }

      // Step rail highlight
      document.querySelectorAll('.step-rail a, .wizard-dots button').forEach((a, i) => {
        const on = i === index;
        a.classList.toggle('is-active', on);
        a.classList.toggle('is-done', i < index);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });

      updateStudioSummary(form);
      if (moveFocus) {
        const heading = steps[index].querySelector('h2, h3');
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }

      try {
        window.scrollTo({ top: 0, behavior: 'instant' });
      } catch (_) {
        window.scrollTo(0, 0);
      }
    }

    function go(to) {
      if (to < 0 || to >= steps.length) return;
      if (to > index && !validateStep(steps[index])) return;
      index = to;
      render(true);
    }

    if (prevBtn) prevBtn.addEventListener('click', () => go(index - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(index + 1));

    // Step rail / dots
    document.querySelectorAll('.step-rail a').forEach((a, i) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (i <= index || validateStep(steps[index])) go(i);
      });
    });

    // Compact help: hide by default, optional toggle
    form.classList.add('wizard-form');
    document.body.classList.add('wizard-mode');
    form.dataset.wizardReady = '1';

    render(false);

    const api = { go, render, get index() { return index; }, get steps() { return steps; } };
    form._wizardApi = api;
    return api;
  }

  window.MutuaUI = {
    applyTheme,
    initTheme,
    toast,
    softAlert,
    initWizard,
  };

  function boot() {
    initTheme();
    // Generator pages start the wizard only after a pack passes strict validation.
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
