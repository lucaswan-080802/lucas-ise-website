/* ISE English · lesson hub
   Draws every menu page (front page → course → level → folder) from catalog.json.
   Every menu folder has the same small index.html; the page works out where it is from its address. */
(function () {
  'use strict';

  var BASE = document.currentScript.src.replace(/[^/]*$/, ''); // …/shared/
  document.head.appendChild(Object.assign(document.createElement('script'), { src: BASE + 'search.js' })); // search bar
  var ROOT = new URL('../', BASE).pathname;                      // the site root, e.g. /
  var app = document.getElementById('app');
  var path = decodeURIComponent(location.pathname).replace(/index\.html$/, '');
  path = path.slice(ROOT.length).replace(/\/+$/, '');
  var parts = path ? path.split('/') : [];

  function h(tag, props) {
    var el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (props[k] == null || props[k] === false) return;
      if (k === 'class') el.className = props[k]; else el.setAttribute(k, props[k]);
    });
    [].slice.call(arguments, 2).flat(Infinity).forEach(function (c) {
      if (c != null && c !== false) el.append(c.nodeType ? c : String(c));
    });
    return el;
  }
  function link(p) { return ROOT + (p ? p + '/' : ''); }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  function page(cat) {
    var course = cat.courses.find(function (c) { return c.id === parts[0]; });
    var level = course && course.levels.find(function (l) { return l.id === parts[1]; });
    // a class can be limited to some levels: "levels": ["elementary"]
    var folders = course ? course.folders.filter(function (f) { return !level || !f.levels || f.levels.indexOf(level.id) > -1; }) : [];
    var folder = folders.find(function (f) { return f.id === parts[2]; });
    // a level can rename its classes: "folderTitles": { "vocabulary-workshop": "Critical thinking" }
    function named(f) { var t = level && level.folderTitles && level.folderTitles[f.id]; return t ? Object.assign({}, f, { title: t }) : f; }
    if (folder) folder = named(folder);
    var known = [true, !!course, !!level, !!folder][parts.length];
    if (parts.length > 3 || !known) return notFound();

    // levels that use the same book share a class: "shared": [{ "levels": ["basic", "build"], "folders": ["reading"] }]
    function sharedLevels(levelId, folderId) {
      var g = (course.shared || []).find(function (s) { return s.levels.indexOf(levelId) > -1 && s.folders.indexOf(folderId) > -1; });
      return g ? g.levels : [levelId];
    }
    function others(levelId, folderId) {
      return sharedLevels(levelId, folderId).filter(function (id) { return id !== levelId; })
        .map(function (id) { return course.levels.find(function (l) { return l.id === id; }).title; });
    }
    // every lesson in a class, with the folder it lives in, in lesson-number order
    function lessonsIn(levelId, folderId) {
      var list = [];
      sharedLevels(levelId, folderId).forEach(function (id) {
        var key = course.id + '/' + id + '/' + folderId;
        (cat.lessons[key] || []).forEach(function (l) { list.push(Object.assign({ key: key }, l)); });
      });
      if (list.length > 1 && sharedLevels(levelId, folderId).length > 1) list.sort(function (a, b) {
        return String(a.number || '').localeCompare(String(b.number || ''), 'en', { numeric: true });
      });
      return list;
    }
    function count(prefix) {
      return Object.keys(cat.lessons || {}).reduce(function (n, k) {
        return k === prefix || k.indexOf(prefix + '/') === 0 ? n + cat.lessons[k].length : n;
      }, 0);
    }

    var tag, title, lead, items, crumbs = [];
    if (parts.length === 0) {
      tag = 'Lesson hub'; title = ['Choose your ', h('span', { class: 'hl' }, 'course')];
      lead = 'Then pick your level, your class and your lesson.';
      items = cat.courses.map(function (c) {
        var n = count(c.id);
        return { href: link(c.id), disc: c.title.charAt(0), title: c.title, small: c.blurb + (n ? ' · ' + plural(n, 'lesson') : '') };
      });
    } else if (parts.length === 1) {
      tag = course.title; title = ['Choose your ', h('span', { class: 'hl' }, 'level')];
      items = course.levels.map(function (l, i) {
        var n = folders.filter(function (f) { return !f.levels || f.levels.indexOf(l.id) > -1; })
          .reduce(function (s, f) { return s + lessonsIn(l.id, f.id).length; }, 0);
        return { href: link(course.id + '/' + l.id), disc: i + 1, title: l.title,
          small: [l.note, n ? plural(n, 'lesson') : 'Coming soon'].filter(Boolean).join(' · '), empty: !n };
      });
    } else if (parts.length === 2) {
      tag = course.title + ' · ' + level.title; title = ['Choose your ', h('span', { class: 'hl' }, 'class')];
      lead = level.note;
      items = folders.map(named).map(function (f) {
        var n = lessonsIn(level.id, f.id).length, also = others(level.id, f.id);
        var small = [n ? plural(n, 'lesson') : 'Coming soon', also.length ? 'same book as ' + also.join(' & ') : ''].filter(Boolean).join(' · ');
        return { href: link(path + '/' + f.id), disc: f.title.charAt(0), title: f.title, small: small, empty: !n };
      });
    } else {
      tag = level.title + ' · ' + folder.title; title = ['Your ', h('span', { class: 'hl' }, 'lessons')];
      var also = others(level.id, folder.id);
      lead = 'Choose a lesson: class slides and practice activities are inside.' +
        (also.length ? ' ' + level.title + ' and ' + also.join(' & ') + ' use the same ' + folder.title.toLowerCase() + ' book, so these lessons are for both classes.' : '');
      items = lessonsIn(level.id, folder.id).map(function (l) {
        return { href: link(l.key + '/' + l.folder), disc: l.number || '•', title: l.title, small: l.subtitle };
      });
    }
    if (course) crumbs.push(['ISE English', link('')]);
    if (level) crumbs.push([course.title, link(course.id)]);
    if (folder) crumbs.push([level.title, link(course.id + '/' + level.id)]);

    document.title = (parts.length ? [course, level, folder].filter(Boolean).map(function (x) { return x.title; }).join(' · ') + ' · ' : '') + 'ISE English';
    app.replaceChildren(h('main', { class: 'wrap menu' },
      crumbs.length > 0 && h('nav', { class: 'crumbs', 'aria-label': 'Back' }, crumbs.map(function (c, i) {
        return [i ? h('span', { 'aria-hidden': 'true' }, '›') : '', h('a', { href: c[1] }, i ? c[0] : '‹ ' + c[0])];
      })),
      h('header', { class: 'hero' },
        h('img', { class: 'logo', src: BASE + 'assets/logo.png', alt: 'ISE English' }),
        parts.length === 0 && h('img', { class: 'sticker', src: BASE + 'assets/go-khang.png', alt: '' }),
        h('span', { class: 'tag' }, tag),
        h('h1', { class: 'title' }, title),
        lead && h('p', { class: 'lead' }, lead)),
      items.length ? h('ol', { class: 'act-list' }, items.map(function (it) {
        return h('li', null, h('a', { class: 'act card' + (it.empty ? ' is-empty' : ''), href: it.href },
          h('span', { class: 'disc' }, it.disc),
          h('span', { class: 'act-text' }, h('strong', null, it.title), it.small && h('small', null, it.small)),
          h('span', { class: 'go', 'aria-hidden': 'true' }, '›')));
      })) : h('div', { class: 'card panel empty-note' },
        h('p', { class: 'eyebrow' }, 'Coming soon'),
        h('p', null, 'There are no lessons here yet. Ask your teacher for the link to your lesson.'))));
  }

  function notFound() {
    app.replaceChildren(h('main', { class: 'wrap menu' },
      h('div', { class: 'card panel' }, h('p', { class: 'eyebrow' }, 'Page not found'),
        h('p', null, 'This page isn’t in the lesson list. '), h('div', { class: 'actions' }, h('a', { class: 'btn primary', href: link('') }, 'Go to the front page')))));
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register(ROOT + 'sw.js').catch(function () {});
  }

  fetch(ROOT + 'catalog.json', { cache: 'no-cache' })
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(page)
    .catch(function (e) {
      app.replaceChildren(h('main', { class: 'wrap' }, h('div', { class: 'card panel' },
        h('p', { class: 'eyebrow' }, 'Something went wrong'),
        h('p', null, location.protocol === 'file:'
          ? 'Open this page through a web address, not as a file (see README, “Test on your computer”).'
          : 'Could not read catalog.json: ' + e.message))));
    });
})();
