/**
 * COOP-OS UI helpers — theme, toasts, a11y polish
 */
(function () {
  const THEME_KEY = 'coop-os-theme';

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
      const next = resolved === 'dark' ? 'light' : 'dark';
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

  // Patch alert for generators to toast when possible (keep alert as fallback)
  function softAlert(message) {
    const isError = /erreur|error|failed|n'a pas/i.test(message);
    const isSuccess = /succès|success|généré|generated/i.test(message);
    toast(message, isError ? 'error' : isSuccess ? 'success' : 'warning');
  }

  window.CoopUI = {
    applyTheme,
    initTheme,
    toast,
    softAlert,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTheme);
  } else {
    initTheme();
  }
})();
