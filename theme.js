'use strict';

// Theme follows the OS until the visitor picks one with the header toggle.
// The choice is stamped as <html data-theme> by an inline script in <head>
// (so there is no flash) and stored in localStorage.theme.
(function () {
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: light)');
  const current = () => root.dataset.theme || (media.matches ? 'light' : 'dark');

  function syncButton(btn) {
    const next = current() === 'dark' ? 'light' : 'dark';
    btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    btn.title = 'Switch to ' + next + ' theme';
  }

  document.addEventListener('DOMContentLoaded', function () {
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      syncButton(btn);
      media.addEventListener('change', function () { syncButton(btn); });
      btn.addEventListener('click', function () {
        const next = current() === 'dark' ? 'light' : 'dark';
        root.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked: choice lasts for this visit */ }
        syncButton(btn);
      });
    }

    // Copy buttons: <button data-copy="#element-id">. Result is announced in #copy-status.
    const status = document.getElementById('copy-status');
    document.querySelectorAll('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () {
        const src = document.querySelector(b.dataset.copy);
        if (!src) return;
        const text = src.innerText.trim();
        const done = function (msg) { if (status) status.textContent = msg; };
        const fallback = function () {
          const range = document.createRange();
          range.selectNodeContents(src);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          done('Press Ctrl+C or Cmd+C to copy the selected text.');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done('Copied to clipboard.'); }, fallback);
        } else {
          fallback();
        }
      });
    });
  });
})();
