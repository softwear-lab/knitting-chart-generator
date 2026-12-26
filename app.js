/**
 * Knitting Chart Generator - Application Entry Point / Compatibility Bridge
 * Includes Dark/Light Theme System, Inline SVG Icons, Toast Helper, & Umami Analytics
 */

const KCG_SVG_ICONS = {
  sun: '<svg class="sl-icon sl-icon-md" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
  moon: '<svg class="sl-icon sl-icon-md" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  check: '<svg class="sl-icon sl-icon-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  info: '<svg class="sl-icon sl-icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  error: '<svg class="sl-icon sl-icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
};

let currentTheme = 'dark';

/**
 * Safely tracks custom events with Umami Analytics
 */
function trackEvent(eventName, eventData = {}) {
  if (window.umami && typeof window.umami.track === 'function') {
    try {
      window.umami.track(eventName, eventData);
    } catch (err) {}
  }
}

/**
 * Subtle toast feedback helper
 */
let kcgToastTimeout = null;
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  if (kcgToastTimeout) {
    clearTimeout(kcgToastTimeout);
    kcgToastTimeout = null;
  }
  toast.setAttribute('data-type', type);
  const msgEl = toast.querySelector('.toast-message');
  if (msgEl) msgEl.textContent = message;
  const iconEl = document.getElementById('toast-icon');
  if (iconEl) {
    if (type === 'error') iconEl.innerHTML = KCG_SVG_ICONS.error;
    else if (type === 'info') iconEl.innerHTML = KCG_SVG_ICONS.info;
    else iconEl.innerHTML = KCG_SVG_ICONS.check;
  }
  toast.classList.add('show');
  kcgToastTimeout = setTimeout(() => {
    toast.classList.remove('show');
    kcgToastTimeout = null;
  }, 2800);
}

/**
 * Updates UI theme toggle button SVG icons and labels
 */
function updateThemeButtons(theme) {
  const buttons = [
    document.getElementById('theme-toggle-btn'),
    document.getElementById('theme-toggle-btn-mobile')
  ];

  buttons.forEach(btn => {
    if (!btn) return;
    if (theme === 'light') {
      btn.innerHTML = KCG_SVG_ICONS.moon;
      btn.setAttribute('title', 'Switch to Dark Theme');
      btn.setAttribute('aria-label', 'Switch to Dark Theme');
    } else {
      btn.innerHTML = KCG_SVG_ICONS.sun;
      btn.setAttribute('title', 'Switch to Light Theme');
      btn.setAttribute('aria-label', 'Switch to Light Theme');
    }
  });
}

/**
 * Apply theme to DOM, storage, and toggle button icons
 */
function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  if (document.body) {
    document.body.setAttribute('data-theme', theme);
  }

  try {
    localStorage.setItem('theme', theme);
  } catch (e) {
    try {
      sessionStorage.setItem('theme', theme);
    } catch (e2) {}
  }

  updateThemeButtons(theme);
}

function isLocalDevHost() {
  return window.location.protocol === 'file:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';
}

function isTrustedSoftwearOrigin(origin) {
  if (origin === 'https://softwear-lab.github.io') return true;
  if (window.location.origin && window.location.origin !== 'null' && origin === window.location.origin) return true;
  if (window.location.protocol === 'file:' && origin === 'null') return true;
  if (isLocalDevHost() && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return true;
  return false;
}

function getSoftwearParentTargetOrigin() {
  if (window.location.origin && window.location.origin !== 'null') {
    return window.location.origin;
  }
  return window.location.protocol === 'file:' ? '*' : 'https://softwear-lab.github.io';
}

/**
 * Toggle theme between dark and light
 */
function toggleTheme() {
  const targetTheme = currentTheme === 'light' ? 'dark' : 'light';
  trackEvent('toggle-theme', { theme: targetTheme });
  applyTheme(targetTheme);

  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'theme-change', theme: targetTheme }, getSoftwearParentTargetOrigin());
    }
  } catch (e) {}
}

/**
 * Initialize saved or system preference theme
 */
function initTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('theme') || sessionStorage.getItem('theme');
  } catch (e) {}

  if (savedTheme === 'light' || savedTheme === 'dark') {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    applyTheme('light');
  } else {
    applyTheme('dark');
  }
}

window.applyTheme = applyTheme;
window.toggleTheme = toggleTheme;
window.trackEvent = trackEvent;
window.initTheme = initTheme;
window.showToast = showToast;
window.isTrustedSoftwearOrigin = isTrustedSoftwearOrigin;
window.getSoftwearParentTargetOrigin = getSoftwearParentTargetOrigin;

function setupThemeListeners() {
  applyTheme(currentTheme);

  const desktopBtn = document.getElementById('theme-toggle-btn');
  if (desktopBtn) desktopBtn.onclick = toggleTheme;

  const mobileBtn = document.getElementById('theme-toggle-btn-mobile');
  if (mobileBtn) mobileBtn.onclick = toggleTheme;
}

initTheme();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupThemeListeners);
} else {
  setupThemeListeners();
}
window.addEventListener('load', setupThemeListeners);

window.addEventListener('storage', (e) => {
  if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
    applyTheme(e.newValue);
  }
});

window.addEventListener('message', (e) => {
  if (!isTrustedSoftwearOrigin(e.origin)) return;
  if (e.data && e.data.type === 'theme-change' && (e.data.theme === 'light' || e.data.theme === 'dark')) {
    applyTheme(e.data.theme);
  }
});
