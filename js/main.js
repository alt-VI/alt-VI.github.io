/* alt:VI static site interactions - no dependencies */
(function () {
  'use strict';

  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };
  var copyStatus = document.getElementById('copy-status');

  function announce(message) {
    if (copyStatus) copyStatus.textContent = message;
  }

  /* Clipboard */

  async function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        /* fall through to the textarea fallback */
      }
    }
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
    area.remove();
    return ok;
  }

  async function copyWithFeedback(button, text) {
    var label = $('[data-copy-label]', button);
    if (!label) return;
    var original = label.dataset.original || label.textContent;
    label.dataset.original = original;
    var ok = await writeClipboard(text);
    if (!ok) {
      announce('Clipboard access was blocked. Select the text and copy it manually.');
      return;
    }
    button.classList.add('is-copied');
    label.textContent = 'Copied';
    announce('Copied to clipboard.');
    window.clearTimeout(Number(button.dataset.timer || 0));
    button.dataset.timer = String(window.setTimeout(function () {
      button.classList.remove('is-copied');
      label.textContent = original;
    }, 1800));
  }

  function initCopyButtons() {
    $$('[data-copy-target]').forEach(function (button) {
      button.addEventListener('click', function () {
        var target = document.querySelector(button.dataset.copyTarget);
        if (target) copyWithFeedback(button, target.textContent.trim());
      });
    });

    $$('[data-copy-active]').forEach(function (button) {
      button.addEventListener('click', function () {
        var widget = button.closest('[data-tabs]');
        var panel = widget ? widget.querySelector('[role="tabpanel"]:not([hidden])') : null;
        var code = panel ? panel.querySelector('code') : null;
        if (code) copyWithFeedback(button, code.textContent.trim());
      });
    });
  }

  /* Tabs: server code samples */

  function initTabs(root) {
    var tabs = $$('[role="tab"]', root);
    if (!tabs.length) return;

    function activate(tab, moveFocus) {
      tabs.forEach(function (item) {
        var selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(item.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
      if (moveFocus) tab.focus();
      root.dispatchEvent(new CustomEvent('tabchange', { detail: { tab: tab } }));
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (event) {
        var index = tabs.indexOf(tab);
        var next = null;
        if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
        else if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === 'Home') next = tabs[0];
        else if (event.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          activate(next, true);
        }
      });
    });

    var selected = tabs.filter(function (tab) { return tab.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    activate(selected, false);
  }

  function initCodeTabs() {
    var widget = $('.code-widget');
    if (!widget) return;
    var fileLabel = $('#code-file-label', widget);
    widget.addEventListener('tabchange', function (event) {
      if (fileLabel) fileLabel.textContent = event.detail.tab.textContent.trim();
    });
  }

  /* FAQ accordions */

  function initFaq() {
    var triggers = $$('.faq-trigger');
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var expanded = trigger.getAttribute('aria-expanded') === 'true';
        triggers.forEach(function (other) {
          if (other === trigger) return;
          other.setAttribute('aria-expanded', 'false');
          var otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.hidden = true;
        });
        trigger.setAttribute('aria-expanded', String(!expanded));
        var panel = document.getElementById(trigger.getAttribute('aria-controls'));
        if (panel) panel.hidden = expanded;
      });
    });
  }

  /* Mobile navigation */

  function initNavigation() {
    var header = $('.site-header');
    var toggle = $('.nav-toggle');
    var nav = $('#primary-nav');
    if (!header || !toggle || !nav) return;

    function setOpen(open, returnFocus) {
      header.classList.toggle('nav-open', open);
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (!open && returnFocus) toggle.focus();
    }

    toggle.addEventListener('click', function () {
      setOpen(!header.classList.contains('nav-open'), false);
    });

    $$('a', nav).forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false, false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        setOpen(false, true);
      }
    });

    document.addEventListener('click', function (event) {
      if (!header.classList.contains('nav-open')) return;
      if (header.contains(event.target)) return;
      setOpen(false, false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1000 && header.classList.contains('nav-open')) {
        setOpen(false, false);
      }
    });
  }

  /* Scroll spy for section links */

  function initScrollSpy() {
    var links = $$('.nav-links a[href^="#"]');
    if (!links.length) return;
    var targets = links.map(function (link) { return document.getElementById(link.getAttribute('href').slice(1)); }).filter(Boolean);

    function setActive(id) {
      links.forEach(function (link) {
        var active = id !== null && link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }

    function clearOnTop() {
      if (window.scrollY < 180) setActive(null);
    }

    if ('IntersectionObserver' in window) {
      var visible = {};
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visible[entry.target.id] = true;
          else delete visible[entry.target.id];
        });
        var current = targets.filter(function (target) { return visible[target.id]; })[0];
        if (current) setActive(current.id);
        else clearOnTop();
      }, { rootMargin: '-28% 0px -58% 0px', threshold: 0 });
      targets.forEach(function (target) { observer.observe(target); });
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        clearOnTop();
        ticking = false;
      });
    }, { passive: true });
  }

  /* Footer year */

  function initYear() {
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  document.addEventListener('DOMContentLoaded', function () {
    $$('[data-tabs]').forEach(initTabs);
    initCopyButtons();
    initCodeTabs();
    initFaq();
    initNavigation();
    initScrollSpy();
    initYear();
  });
})();
