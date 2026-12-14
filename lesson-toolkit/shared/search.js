/* ISE English · site search
   Loaded by hub.js and engine.js, so every menu page and lesson page gets the search bar.
   No build step: on first use it reads catalog.json and each lesson's content.json, and builds
   the index in the browser. Nothing is sent anywhere. A new lesson in catalog.json is found automatically.
   Search ignores capitals and Vietnamese accents (tiet = tiết) and allows one small typo in words of 5+ letters. */
(function () {
  'use strict';
  if (document.querySelector('.site-search')) return;

  var BASE = document.currentScript.src.replace(/[^/]*$/, ''); // …/shared/
  var ROOT = new URL('../', BASE).pathname;
  var index = null, loading = null, filter = '';

  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd')
      .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // One typo allowed (insert, delete, swap or change one letter) for words of 5+ letters.
  function close(a, b) {
    if (a === b) return true;
    if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    var i = 0; while (i < a.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }

  /* ---------- index ---------- */
  function build() {
    if (loading) return loading;
    loading = fetch(ROOT + 'catalog.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (cat) {
      var jobs = [];
      Object.keys(cat.lessons || {}).forEach(function (key) {
        var p = key.split('/'), course = cat.courses.find(function (c) { return c.id === p[0]; }) || {};
        var level = (course.levels || []).find(function (l) { return l.id === p[1]; }) || {};
        var folder = (course.folders || []).find(function (f) { return f.id === p[2]; }) || {};
        if (level.folderTitles && level.folderTitles[p[2]]) folder = { title: level.folderTitles[p[2]] };
        // a class that several levels share (same book): "IELTS · Basic & Build · Speaking"
        var g = (course.shared || []).find(function (s) { return s.levels.indexOf(p[1]) > -1 && s.folders.indexOf(p[2]) > -1; });
        if (g) level = Object.assign({}, level, { title: g.levels.map(function (id) {
          return ((course.levels || []).find(function (l) { return l.id === id; }) || { title: id }).title;
        }).join(' & ') });
        cat.lessons[key].forEach(function (l) {
          if (!l.title || !level.title) console.warn('[search] lesson missing a title or level:', key, l.folder);
          var item = {
            course: p[0], href: ROOT + key + '/' + l.folder + '/',
            title: (l.number ? 'Lesson ' + l.number + ': ' : '') + (l.title || l.folder),
            where: [course.title, level.title, folder.title].filter(Boolean).join(' · '),
            sub: l.subtitle || '', words: []
          };
          item.head = norm([item.title, l.subtitle, course.title, level.title, level.note, folder.title].join(' '));
          jobs.push(fetch(item.href + 'content.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (c) {
            (c.vocab || []).forEach(function (v) {
              var w = v.word || v.term || v.front;
              if (w) item.words.push({ w: w, m: v.meaning_vi || v.definition_en || '', n: norm(w + ' ' + (v.meaning_vi || '')) });
            });
          }).catch(function () {}).then(function () { return item; }));
        });
      });
      return Promise.all(jobs);
    }).then(function (items) { index = items; return items; });
    return loading;
  }

  function search(q) {
    var terms = norm(q).split(' ').filter(Boolean);
    if (!terms.length) return [];
    function hit(text) {
      var toks = text.split(' ');
      return terms.every(function (t) {
        return text.indexOf(t) > -1 || toks.some(function (k) { return close(t, k) || (t.length >= 5 && (close(t, k.slice(0, t.length)) || close(t, k.slice(0, t.length - 1)))); });
      });
    }
    var out = [];
    index.forEach(function (it) {
      if (filter && it.course !== filter) return;
      var words = it.words.filter(function (w) { return hit(w.n); });
      var head = hit(it.head);
      if (head || words.length) out.push({ it: it, words: words, score: (head ? 2 : 0) + Math.min(words.length, 3) });
    });
    return out.sort(function (a, b) { return b.score - a.score; });
  }

  /* ---------- UI ---------- */
  var box = h('div', 'site-search wrap'), form = h('form', 'ss-form'), input = h('input'), list = h('div', 'ss-results');
  form.setAttribute('role', 'search');
  input.type = 'search'; input.placeholder = 'Search lessons and words…'; input.setAttribute('aria-label', 'Search lessons and words');
  input.autocomplete = 'off'; input.enterKeyHint = 'search';
  var chips = h('div', 'ss-chips');
  [['', 'All'], ['communication', 'Communication'], ['ielts', 'IELTS']].forEach(function (c, i) {
    var b = h('button', 'ss-chip' + (i ? '' : ' on'), c[1]); b.type = 'button';
    b.onclick = function () { filter = c[0]; chips.querySelectorAll('.ss-chip').forEach(function (x) { x.classList.toggle('on', x === b); }); render(); };
    chips.append(b);
  });
  form.append(input); box.append(form, chips, list);
  list.hidden = true; chips.hidden = true;

  function render() {
    var q = input.value.trim();
    chips.hidden = list.hidden = !q;
    if (!q) return;
    if (!index) { list.replaceChildren(h('p', 'ss-note', 'Loading…')); build().then(render); return; }
    var res = search(q);
    if (!res.length) {
      list.replaceChildren(h('p', 'ss-note', 'No results for “' + q + '”. Try a shorter word, a lesson name or a level (Elementary, Basic…).'));
      return;
    }
    list.replaceChildren.apply(list, res.slice(0, 12).map(function (r) {
      var a = h('a', 'ss-item card'); a.href = r.it.href;
      a.append(h('strong', null, r.it.title), h('small', null, r.it.where));
      var snip = r.words.length ? r.words.slice(0, 3).map(function (w) { return w.w + (w.m ? ' (' + w.m + ')' : ''); }).join(' · ') : r.it.sub;
      if (snip) a.append(h('span', 'ss-snip', snip));
      return a;
    }));
  }
  var t; input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(render, 120); });
  input.addEventListener('focus', build);
  form.addEventListener('submit', function (e) { e.preventDefault(); var a = list.querySelector('a'); if (a) location.href = a.href; });
  input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { input.value = ''; render(); input.blur(); } });
  addEventListener('keydown', function (e) {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) {
      e.preventDefault(); input.focus();
    }
  });

  var app = document.getElementById('app');
  if (app) app.before(box); else document.body.prepend(box);
})();
