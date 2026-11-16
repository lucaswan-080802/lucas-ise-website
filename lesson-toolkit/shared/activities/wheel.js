/* Spin the wheel: one segment per vocab word. Spin, the student uses the word,
   then the teacher (or student) taps Good or Not yet. Each word comes up once. */
ISE.register('wheel', {
  start: function (ctx) {
    var h = ISE.h, items = ctx.items, n = items.length, seg = 360 / n;
    var used = [], angle = 0, busy = false, pending = null;
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    ctx.setTotal(n);

    var NS = 'http://www.w3.org/2000/svg';
    function s(tag, attrs, text) {
      var el = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      if (text) el.textContent = text;
      return el;
    }
    function pt(a) { a = a * Math.PI / 180; return (100 + 98 * Math.sin(a)).toFixed(2) + ',' + (100 - 98 * Math.cos(a)).toFixed(2); }
    var colors = ['#F6CC16', '#FFFFFF', '#FEF6DA'];
    var svg = s('svg', { viewBox: '0 0 200 200', class: 'wheel-svg', 'aria-hidden': 'true' });
    var paths = items.map(function (v, k) {
      var g = s('g', {});
      var p = s('path', { d: 'M100,100 L' + pt(k * seg) + ' A98,98 0 ' + (seg > 180 ? 1 : 0) + ' 1 ' + pt((k + 1) * seg) + ' Z',
        fill: colors[n % 3 === 1 && k === n - 1 ? 1 : k % 3], stroke: '#1E201F', 'stroke-width': '.8' });
      var t = s('text', { x: '186', y: '100', 'text-anchor': 'end', 'dominant-baseline': 'middle',
        transform: 'rotate(' + ((k + 0.5) * seg - 90) + ' 100 100)', 'font-size': n > 10 ? 7 : 8, 'font-weight': 800 }, v.word);
      g.append(p, t); svg.append(g);
      return g;
    });
    svg.append(s('circle', { cx: 100, cy: 100, r: 13, fill: '#1E201F' }));

    var result = h('div', { class: 'wheel-result', 'aria-live': 'polite' });
    var spin = h('button', { class: 'btn primary', onclick: go }, 'Spin');
    ctx.show(h('section', { class: 'card panel wheel' },
      h('p', { class: 'eyebrow' }, 'Spin the wheel · Use the word in a sentence'),
      h('div', { class: 'wheel-box', onclick: go }, h('span', { class: 'pointer' }), svg),
      result, h('div', { class: 'actions' }, spin)));

    function go() {
      if (busy || pending != null) return;
      var free = items.map(function (_, k) { return k; }).filter(function (k) { return used.indexOf(k) < 0; });
      var k = free[Math.floor(Math.random() * free.length)];
      var centre = (k + 0.5) * seg + (Math.random() - 0.5) * seg * 0.6;
      angle += (still ? 0 : 360 * 5) + (((360 - centre - angle) % 360) + 360) % 360;
      busy = true; spin.disabled = true;
      svg.style.transform = 'rotate(' + angle + 'deg)';
      result.replaceChildren();
      setTimeout(function () { busy = false; land(k); }, still ? 60 : 4200);
    }
    function land(k) {
      var v = items[k];
      pending = k;
      ISE.beep(true);
      var mean = h('button', { class: 'chip', onclick: function () { mean.textContent = v.meaning_vi; mean.classList.add('shown'); } }, 'Meaning');
      result.replaceChildren(
        h('p', { class: 'wheel-word' }, v.word),
        h('div', { class: 'helpers' }, mean),
        h('div', { class: 'actions' },
          h('button', { class: 'btn', onclick: function () { rate(false); } }, 'Not yet'),
          h('button', { class: 'btn primary', onclick: function () { rate(true); } }, 'Good')));
      spin.hidden = true;
    }
    function rate(ok) {
      var k = pending, v = items[k];
      pending = null;
      used.push(k);
      paths[k].classList.add('used');
      ISE.flash(null, ok);
      ctx.mark(ok, ok ? null : { prompt: v.word, answer: v.example || v.meaning_vi });
      if (used.length === n) return ctx.finish();
      result.replaceChildren();
      spin.hidden = false; spin.disabled = false; spin.focus({ preventScroll: true });
    }
    ctx.onKey(function (e) {
      if (pending == null && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); go(); }
      else if (pending != null && (e.key === '1' || e.key === 'ArrowRight')) rate(true);
      else if (pending != null && (e.key === '2' || e.key === 'ArrowLeft')) rate(false);
    });
  }
});
