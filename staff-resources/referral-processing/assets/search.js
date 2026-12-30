/* Home-page search for Referral Management.
   Reads every page listed in assets/site.js, splits each into sections, and searches them.
   On the published site it reads the live pages, so new content is searchable with no extra work.
   When opened as a local file it falls back to assets/search-index.js (a saved copy). */
(function () {
  var input = document.getElementById('site-search');
  if (!input) return;
  var resultsEl = document.getElementById('results');
  var browseEl = document.getElementById('browse');
  var statusEl = document.getElementById('search-status');
  var clearBtn = document.getElementById('search-clear');
  var PAGE_SIZE = 15, shown = PAGE_SIZE, index = [];

  var STOP = 'a an the to of for and or in on is are be do does how what when where which with my i it this that from by at as can you we should'.split(' ');
  var SYN = {
    wc: ['workers comp'], comp: ['workers comp'], va: ['veteran', 'triwest'], pt: ['physical therapy'],
    ot: ['occupational therapy'], hh: ['home health'], rm: ['referral management'], neuro: ['neurolog'],
    onc: ['oncolog'], ortho: ['orthop'], pulm: ['pulmon'], bh: ['behavioral health'], er: ['emergency'],
    ed: ['emergency department'], pfts: ['pft'], xray: ['x-ray'], uro: ['urolog']
  };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function clean(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function toRe(term, wholeWord) {
    var body = term.split('').map(function (ch) { return ch === ' ' ? '\\s+' : reEsc(ch); }).join("['\u2019]?");
    var lead = /^\w/.test(term) ? '\\b' : '';          // words must start at a word boundary
    return new RegExp(lead + body + (wholeWord ? '\\b' : ''), 'gi');
  }
  // "vasectomy" should find "vasectomies", "failed" should find "failures"
  function stem(t) {
    var m = t.match(/^(.{4,}?)(ies|ing|ed|es|s|y)$/);
    return m ? m[1] : null;
  }
  function count(re, s) { re.lastIndex = 0; var m = s.match(re); return m ? m.length : 0; }

  function parse(q) {
    var seen = {}, groups = [];
    q.toLowerCase().replace(/['\u2019]/g, '').split(/[\s,;]+/).forEach(function (t) {
      if (!t || seen[t] || STOP.indexOf(t) !== -1) return; seen[t] = 1;
      var alts = [toRe(t, t.length <= 2)];
      var st = t.length >= 5 ? stem(t) : null; if (st) alts.push(toRe(st, false));
      (SYN[t] || []).forEach(function (a) { alts.push(toRe(a, false)); });
      groups.push(alts);
    });
    return groups.slice(0, 6);
  }

  function score(ch, groups, phrase) {
    var head = ch.heading || '', total = 0;
    for (var g = 0; g < groups.length; g++) {
      var best = 0, inHead = false, inTitle = false;
      for (var a = 0; a < groups[g].length; a++) {
        var re = groups[g][a];
        if (count(re, head)) inHead = true;
        if (count(re, ch.title)) inTitle = true;
        best = Math.max(best, count(re, ch.text));
      }
      if (!inHead && !inTitle && !best) return 0;
      total += (inHead ? 8 : 0) + (inTitle ? 4 : 0) + Math.min(best, 5);
    }
    var h = head.toLowerCase().replace(/['\u2019]/g, ''), t = ch.text.toLowerCase().replace(/['\u2019]/g, '');
    if (groups.length > 1 && phrase) {
      if (h.indexOf(phrase) !== -1) total += 10;
      if (t.indexOf(phrase) !== -1) total += 4;
    }
    if (ch.type !== 'AutoText') total += 2;
    return total;
  }

  function ranges(text, groups) {
    var r = [];
    groups.forEach(function (alts) { alts.forEach(function (re) {
      re.lastIndex = 0; var m;
      while ((m = re.exec(text)) !== null) {
        var end = m.index + m[0].length;
        while (end < text.length && /[A-Za-z0-9]/.test(text.charAt(end))) end++;   // highlight the whole word
        r.push([m.index, end]); if (m[0].length === 0) re.lastIndex++;
      }
    }); });
    r.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    r.forEach(function (x) { var l = merged[merged.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else merged.push([x[0], x[1]]); });
    return merged;
  }
  function highlight(text, groups) {
    var out = '', pos = 0;
    ranges(text, groups).forEach(function (r) { out += esc(text.slice(pos, r[0])) + '<mark>' + esc(text.slice(r[0], r[1])) + '</mark>'; pos = r[1]; });
    return out + esc(text.slice(pos));
  }
  function snippet(ch, groups) {
    var text = ch.text, rs = ranges(text, groups), start = 0;
    if (rs.length) start = Math.max(0, rs[0][0] - 70);
    var end = Math.min(text.length, start + 230);
    if (start > 0) { var sp = text.indexOf(' ', start); if (sp !== -1 && sp < start + 20) start = sp + 1; }
    var piece = text.slice(start, end);
    if (end < text.length) piece = piece.replace(/\s+\S*$/, '');
    return (start > 0 ? '\u2026' : '') + highlight(piece, groups) + (end < text.length ? '\u2026' : '');
  }
  function typeClass(t) { return 't-' + t.toLowerCase().replace(/[^a-z]+/g, '-'); }

  /* ---------- rendering ---------- */
  function render() {
    var q = input.value.trim();
    clearBtn.hidden = !q;
    var groups = q.length >= 2 ? parse(q) : [];
    if (!groups.length) { resultsEl.innerHTML = ''; statusEl.textContent = ''; browseEl.hidden = false; return; }
    browseEl.hidden = true;
    var phrase = q.toLowerCase().replace(/['\u2019]/g, '');
    var hits = [];
    index.forEach(function (ch, i) { var s = score(ch, groups, phrase); if (s) hits.push({ ch: ch, s: s, i: i }); });
    hits.sort(function (a, b) { return b.s - a.s || a.i - b.i; });

    if (!index.length) {
      statusEl.textContent = '';
      resultsEl.innerHTML = '<div class="no-hits"><strong>Search is not available yet.</strong> If you opened this page as a file on your computer, open the published site instead.</div>';
      return;
    }
    if (!hits.length) {
      statusEl.textContent = 'No results';
      resultsEl.innerHTML = '<div class="no-hits"><strong>Nothing found for &ldquo;' + esc(q) + '&rdquo;.</strong> Try fewer or different words, or <a href="#" id="back-browse">browse everything</a>.</div>';
      var b = document.getElementById('back-browse');
      if (b) b.addEventListener('click', function (e) { e.preventDefault(); input.value = ''; render(); input.focus(); });
      return;
    }
    statusEl.textContent = hits.length + (hits.length === 1 ? ' result' : ' results') + ' for \u201C' + q + '\u201D';
    var html = hits.slice(0, shown).map(function (h) {
      var ch = h.ch, path = esc(ch.title) + (ch.heading ? ' \u203A ' + esc(ch.heading) : '');
      return '<a class="result" href="' + esc(ch.url) + '"><div class="result-top"><span class="rtype ' + typeClass(ch.type) + '">' + esc(ch.type) + '</span><span class="rpath">' + path + '</span></div><div class="rsnip">' + snippet(ch, groups) + '</div></a>';
    }).join('');
    if (hits.length > shown) html += '<button type="button" class="more" id="more-btn">Show ' + Math.min(PAGE_SIZE, hits.length - shown) + ' more</button>';
    resultsEl.innerHTML = html;
    var m = document.getElementById('more-btn');
    if (m) m.addEventListener('click', function () { shown += PAGE_SIZE; render(); });
  }

  /* ---------- building the index from the pages ---------- */
  function autotextChunks() {
    var T = window.AUTOTEXT || {};
    return Object.keys(T).map(function (k) {
      var t = T[k];
      return { title: 'AutoText Library', type: 'AutoText', heading: (t.code ? t.code + '  ' : '') + t.title, url: 'autotext-library.html#at-' + k, text: clean(t.title + ' ' + t.body) };
    });
  }

  function chunkDoc(doc, page) {
    var main = doc.querySelector('main') || doc.body;
    var HEAD = '.sec-title,.section-heading,.step-card-title,.step-title,h2';
    var walker = doc.createTreeWalker(main, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.nodeType === 1 && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    function idOf(el) { for (var e = el; e && e !== main.parentNode; e = e.parentElement) { if (e.id) return e.id; } return null; }
    function mk(h, id, row) { var c = { heading: h, id: id, parts: [], rowEl: row || null }; chunks.push(c); return c; }
    var chunks = [], cur = mk('', null), lastHead = '', lastId = null, headEl = null, node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 1) {
        if (node.matches(HEAD)) { lastHead = clean(node.textContent); lastId = idOf(node); cur = mk(lastHead, lastId); headEl = node; }
        else if (node.tagName === 'TR' && node.closest('tbody')) {
          var first = node.querySelector('td,th'); cur = mk(clean(first ? first.textContent : ''), idOf(node) || lastId, node);
          cur.byQuery = node.hasAttribute('data-search');
        }
        continue;
      }
      if (!node.nodeValue.trim()) continue;
      if (headEl && headEl.contains(node)) continue;
      if (cur.rowEl && !cur.rowEl.contains(node)) cur = mk(lastHead, lastId);
      cur.parts.push(node.nodeValue);
    }
    var out = [];
    chunks.forEach(function (c) {
      var text = clean(c.parts.join(' '));
      if ((!c.heading && text.length < 30) || (text.length < 12 && !c.heading)) return;
      var url = page.href + (c.byQuery ? '?q=' + encodeURIComponent(c.heading) : (c.id ? '#' + c.id : ''));
      out.push({ title: page.title, type: page.type, heading: c.heading, url: url, text: text.slice(0, 3000) });
    });
    return out;
  }

  function crawl() {
    var pages = window.SITE_PAGES || [];
    return Promise.all(pages.map(function (p) {
      return fetch(p.href).then(function (r) { if (!r.ok) throw 0; return r.text(); })
        .then(function (h) { return chunkDoc(new DOMParser().parseFromString(h, 'text/html'), p); })
        .catch(function () { return null; });
    })).then(function (all) {
      var out = [], ok = 0;
      all.forEach(function (a) { if (a) { ok++; out = out.concat(a); } });
      return { chunks: out.concat(autotextChunks()), ok: ok };
    });
  }
  window.__SEARCH__ = { crawl: crawl };

  /* ---------- wiring ---------- */
  var timer;
  function update() { shown = PAGE_SIZE; render(); try { var u = new URL(location.href); if (input.value.trim()) u.searchParams.set('q', input.value.trim()); else u.searchParams.delete('q'); history.replaceState(null, '', u); } catch (e) {} }
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(update, 120); });
  clearBtn.addEventListener('click', function () { input.value = ''; update(); input.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== input && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
    if (e.key === 'Escape' && document.activeElement === input) { input.value = ''; update(); }
  });
  document.querySelectorAll('[data-q]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-q'); update(); input.focus(); });
  });

  if (window.SEARCH_SNAPSHOT && window.SEARCH_SNAPSHOT.chunks) index = window.SEARCH_SNAPSHOT.chunks;
  var pre = new URLSearchParams(location.search).get('q'); if (pre) input.value = pre;
  render();
  if (/^https?:$/.test(location.protocol)) {
    crawl().then(function (r) { if (r.ok > 0) { index = r.chunks; render(); } });
  }
})();
