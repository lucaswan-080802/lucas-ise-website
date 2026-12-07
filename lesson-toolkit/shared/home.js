/* ISE English · front page: levels and lesson counts from catalog.json, plus the site search. */
(function () {
  'use strict';
  var BASE = document.currentScript.src.replace(/[^/]*$/, ''); // …/shared/
  var ROOT = new URL('../', BASE).pathname;

  document.head.appendChild(Object.assign(document.createElement('script'), { src: BASE + 'search.js' }));
  document.querySelector('[data-search]').addEventListener('click', function (e) {
    var input = document.querySelector('.site-search input');
    if (!input) return; // search not loaded: the link still goes to the levels
    e.preventDefault();
    input.focus({ preventScroll: true });
    document.getElementById('courses').scrollIntoView();
  });

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register(ROOT + 'sw.js').catch(function () {});
  }

  function el(tag, text, href) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (href) e.href = href;
    return e;
  }
  fetch(ROOT + 'catalog.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (cat) {
    document.getElementById('course-list').replaceChildren.apply(document.getElementById('course-list'), cat.courses.map(function (c) {
      var box = el('div'), h = el('h3'), ul = el('ul');
      box.className = 'course';
      h.append(el('a', c.title, ROOT + c.id + '/'));
      c.levels.forEach(function (l) {
        var key = c.id + '/' + l.id + '/', n = 0;
        Object.keys(cat.lessons).forEach(function (k) { if (k.indexOf(key) === 0) n += cat.lessons[k].length; });
        var a = el('a', l.title, ROOT + key), li = el('li');
        a.append(el('small', [l.note, n ? n + (n === 1 ? ' lesson' : ' lessons') : 'Coming soon'].filter(Boolean).join(' · ')));
        li.append(a); ul.append(li);
      });
      box.append(h, ul);
      return box;
    }));
  }).catch(function () {}); // offline on a first visit: the two course links stay
})();
