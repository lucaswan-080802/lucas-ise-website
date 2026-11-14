/* Speed sorting: content.sorting [{ prompt, groups: { "group name": [items] } }].
   One card at a time: tap its group as fast as you can. Keys 1–4, or ← / → for two groups. */
ISE.register('sorting', {
  start: function (ctx) {
    var h = ISE.h, sets = ctx.items, s = 0, t0 = Date.now();
    ctx.setTotal(sets.reduce(function (n, set) {
      return n + Object.keys(set.groups).reduce(function (a, g) { return a + set.groups[g].length; }, 0);
    }, 0));
    round();

    function round() {
      var set = sets[s], names = Object.keys(set.groups), k = 0, busy = false;
      var cards = ISE.shuffle([].concat.apply([], names.map(function (g) {
        return set.groups[g].map(function (t) { return { text: t, group: g }; });
      })));
      var card = h('div', { class: 'sort-card', 'aria-live': 'polite' }), count = h('span', { class: 'chip' });
      var btns = names.map(function (g, gi) {
        return h('button', { class: 'btn sort-btn', onclick: function () { pick(gi); } }, h('span', { class: 'key' }, gi + 1), g);
      });
      ctx.show(h('section', { class: 'card panel sorting' },
        h('p', { class: 'eyebrow' }, 'Set ' + (s + 1) + ' of ' + sets.length + ' · ' + set.prompt),
        count, card, h('div', { class: 'sort-groups' }, btns)));
      ctx.onKey(function (e) {
        var n = +e.key;
        if (n >= 1 && n <= names.length) pick(n - 1);
        else if (names.length === 2 && e.key === 'ArrowLeft') pick(0);
        else if (names.length === 2 && e.key === 'ArrowRight') pick(1);
      });
      next();

      function next() {
        if (k >= cards.length) {
          if (++s < sets.length) return round();
          return ctx.finish({ note: 'Your time: ' + ISE.fmt(Math.round((Date.now() - t0) / 1000)) });
        }
        card.className = 'sort-card';
        card.textContent = cards[k].text;
        void card.offsetWidth;
        card.classList.add('in');
        count.textContent = (k + 1) + ' / ' + cards.length;
      }
      function pick(gi) {
        if (busy || k >= cards.length) return;
        var c = cards[k], ok = names[gi] === c.group;
        busy = true;
        card.classList.add(ok ? 'is-right' : 'is-wrong');
        if (!ok) card.append(h('small', null, '→ ' + c.group));
        ISE.flash(btns[gi], ok);
        ctx.mark(ok, ok ? null : { prompt: c.text, answer: c.group, given: names[gi] });
        setTimeout(function () { busy = false; k++; next(); }, ok ? 260 : 1100);
      }
    }
  }
});
