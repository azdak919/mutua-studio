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
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', resolved === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre');
      btn.setAttribute('title', resolved === 'dark' ? 'Mode clair' : 'Mode sombre');
      btn.dataset.themeState = resolved;
      const icon = btn.querySelector('[data-theme-icon]');
      if (icon) icon.textContent = resolved === 'dark' ? '☀' : '☾';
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

    let index = 0;
    const prevBtn = document.getElementById('wizard-prev');
    const nextBtn = document.getElementById('wizard-next');
    const labelEl = document.getElementById('wizard-step-label');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const isFr = (document.documentElement.lang || 'fr').startsWith('fr');
    const feedback = document.getElementById('wizard-feedback');

    // Hide sticky generate actions until last step
    const sticky = form.querySelector('.generator-sticky-actions');

    function titles() {
      return steps.map((s, i) => {
        const h = s.querySelector('h3');
        return h ? h.textContent.trim() : (isFr ? 'Étape ' : 'Step ') + (i + 1);
      });
    }

    function validateStep(stepEl) {
      const fields = stepEl.querySelectorAll('input, select, textarea');
      for (const f of fields) {
        if (f.disabled || f.type === 'hidden') continue;
        if (f.offsetParent === null && !f.required) continue;
        if (typeof f.checkValidity === 'function' && !f.checkValidity()) {
          const label = stepEl.querySelector('label[for="' + f.id + '"]');
          if (feedback) {
            feedback.hidden = false;
            feedback.dataset.kind = 'user-error';
            feedback.textContent = isFr
              ? 'Champ à compléter : ' + ((label && label.textContent) || f.name || f.id) + '.'
              : 'Please complete: ' + ((label && label.textContent) || f.name || f.id) + '.';
          }
          f.reportValidity();
          return false;
        }
      }
      if (feedback) {
        feedback.hidden = true;
        feedback.textContent = '';
        delete feedback.dataset.kind;
      }
      return true;
    }

    function render() {
      steps.forEach((s, i) => {
        const on = i === index;
        s.classList.toggle('is-active-step', on);
        s.hidden = !on;
        s.style.display = on ? '' : 'none';
      });

      const t = titles();
      if (labelEl) {
        labelEl.textContent = isFr
          ? ('Étape ' + (index + 1) + ' sur ' + steps.length + ' — ' + t[index])
          : ('Step ' + (index + 1) + ' of ' + steps.length + ' — ' + t[index]);
      }
      if (progressBar) {
        const pct = Math.round(((index + 1) / steps.length) * 100);
        progressBar.style.setProperty('--progress', pct + '%');
      }
      if (progressText) {
        progressText.textContent = (index + 1) + ' / ' + steps.length;
      }

      if (prevBtn) {
        prevBtn.disabled = index === 0;
        prevBtn.hidden = false;
        prevBtn.textContent = isFr ? 'Retour' : 'Back';
      }
      if (nextBtn) {
        const last = index === steps.length - 1;
        nextBtn.hidden = last;
        nextBtn.textContent = isFr ? 'Continuer →' : 'Continue →';
      }
      if (sticky) {
        sticky.style.display = index === steps.length - 1 ? 'flex' : 'none';
      }

      // Step rail highlight
      document.querySelectorAll('.step-rail a, .wizard-dots button').forEach((a, i) => {
        const on = i === index;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });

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
      render();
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

    render();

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
