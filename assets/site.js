// Interactions: theme filters, "show all talks", BibTeX dialog.
(function () {
  'use strict';

  /* ── Theme filters ──────────────────────────────────── */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var pubs = Array.prototype.slice.call(document.querySelectorAll('#publications .pub'));
  var status = document.getElementById('pub-status');

  function applyFilter(id) {
    var shown = 0;
    var lastYear = null;
    pubs.forEach(function (p) {
      var match = id === 'all' || p.dataset.theme === id;
      p.hidden = !match;
      if (!match) return;
      shown++;
      // Show the year only on the first visible paper of each year.
      var yearEl = p.querySelector('.pub-year');
      yearEl.classList.toggle('repeat', p.dataset.year === lastYear);
      lastYear = p.dataset.year;
    });
    var label = 'all';
    chips.forEach(function (c) {
      var on = c.dataset.filter === id;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on && id !== 'all') label = c.dataset.label;
    });
    if (status) {
      status.textContent = id === 'all'
        ? 'Showing all ' + shown + '.'
        : 'Showing ' + shown + ' in ' + label + '.';
    }
  }

  chips.forEach(function (c) {
    c.addEventListener('click', function () { applyFilter(c.dataset.filter); });
  });
  // "N papers →" links in the themes list
  document.querySelectorAll('.theme-count[data-filter]').forEach(function (a) {
    a.addEventListener('click', function () { applyFilter(a.dataset.filter); });
  });

  /* ── Show all talks ─────────────────────────────────── */
  var toggle = document.getElementById('talk-toggle');
  var talkList = document.getElementById('talk-list');
  if (toggle && talkList) {
    toggle.addEventListener('click', function () {
      var open = talkList.classList.toggle('expanded');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? toggle.dataset.less : toggle.dataset.more;
    });
  }

  /* ── Clipboard helper ───────────────────────────────── */
  function copyText(value, onDone, onFail) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(onDone, onFail);
    } else {
      onFail();
    }
  }
  function flash(btn, label) {
    var original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.textContent = label;
    setTimeout(function () { btn.textContent = original; }, 2000);
  }

  /* ── Contact: copy email (assembled only on click) ──── */
  var emailBtn = document.getElementById('copy-email');
  if (emailBtn) {
    emailBtn.addEventListener('click', function () {
      var addr = emailBtn.dataset.u + '@' + emailBtn.dataset.d;
      copyText(addr, function () { flash(emailBtn, 'Copied ✓'); }, function () {
        window.location.href = 'mailto:' + addr;
      });
    });
  }

  /* ── Bio tabs + copy ────────────────────────────────── */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var next = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!next) return;
      var target = tabs[(i + next + tabs.length) % tabs.length];
      selectTab(target);
      target.focus();
    });
  });
  var bioBtn = document.getElementById('copy-bio');
  var bioMsg = document.getElementById('bio-msg');
  if (bioBtn) {
    bioBtn.addEventListener('click', function () {
      var panel = document.querySelector('.bio-panel:not([hidden]) .bio-text');
      copyText(panel.textContent.trim(), function () {
        flash(bioBtn, 'Copied ✓');
        bioMsg.textContent = '';
      }, function () {
        bioMsg.textContent = 'Select the text and press Ctrl/⌘ + C.';
      });
    });
  }

  /* ── BibTeX ─────────────────────────────────────────── */
  var dialog = document.getElementById('bib-dialog');
  var text = document.getElementById('bib-text');
  var titleEl = document.getElementById('bib-title');
  var msg = document.getElementById('bib-msg');
  var copyBtn = document.getElementById('bib-copy');

  function clean(s) {
    return (s || '').normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');
  }

  // Builds a BibTeX entry from the paper's fields (used when no `bibtex:` is given).
  function makeBib(p) {
    var names = String(p.authors || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var first = names[0] ? names[0].split(' ') : ['anon'];
    var word = String(p.title).replace(/[“”"‘’']/g, '').split(/\s+/).filter(function (w) { return w.length > 3; })[0] || '';
    var key = clean(first[first.length - 1]) + p.year + clean(word);
    var isArticle = p.bibtype === 'article';
    var venue = isArticle
      ? p.venue
      : (p.venue_full ? p.venue_full + ' (' + p.venue + ')' : p.venue);
    var url = /:\/\//.test(p.url || '') ? p.url : (p.url ? location.origin + '/pdfs/' + p.url : '');
    var lines = [
      '@' + (p.bibtype || 'inproceedings') + '{' + key + ',',
      '  title     = {{' + p.title + '}},',
      '  author    = {' + names.join(' and ') + '},',
      (isArticle ? '  journal   = {' : '  booktitle = {') + venue + '},',
      '  year      = {' + p.year + '},'
    ];
    if (isArticle && p.venue_full) lines.push('  note      = {' + p.venue_full + '},');
    if (p.doi) lines.push('  doi       = {' + p.doi + '},');
    if (url) lines.push('  url       = {' + url + '},');
    lines[lines.length - 1] = lines[lines.length - 1].replace(/,$/, '');
    lines.push('}');
    return lines.join('\n');
  }

  function openBib(pubEl) {
    var data = JSON.parse(pubEl.querySelector('.pub-json').textContent);
    text.value = (data.bibtex || makeBib(data)).trim();
    titleEl.textContent = data.title;
    msg.textContent = '';
    copyBtn.textContent = 'Copy BibTeX';
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    text.focus();
    text.select();
  }

  document.querySelectorAll('.bib-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { openBib(btn.closest('.pub')); });
  });

  if (dialog) {
    document.getElementById('bib-close').addEventListener('click', function () { dialog.close(); });
    // Click on the dimmed backdrop closes the dialog
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    copyBtn.addEventListener('click', function () {
      function fallback() {
        text.focus();
        text.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        if (ok) { copyBtn.textContent = 'Copied ✓'; }
        else { msg.textContent = 'Select the text and press Ctrl/⌘ + C.'; }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text.value).then(function () {
          copyBtn.textContent = 'Copied ✓';
        }, fallback);
      } else {
        fallback();
      }
    });
  }
})();
