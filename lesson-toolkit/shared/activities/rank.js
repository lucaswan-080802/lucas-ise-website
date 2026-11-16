/* Rank order: content.ranking [{ prompt, itemsInCorrectOrder[] }].
   Drag an item onto another to move it there, or tap one item and then another.
   One point per item in the right place. */
ISE.register('rank', {
  start: function (ctx) {
    var h = ISE.h, list = ctx.items, i = 0;
    ctx.setTotal(list.reduce(function (n, r) { return n + r.itemsInCorrectOrder.length; }, 0));
    show();

    function show() {
      var r = list[i], right = r.itemsInCorrectOrder;
      var order = ISE.shuffle(right);
      for (var tries = 0; order.join('|') === right.join('|') && tries < 9; tries++) order = ISE.shuffle(right);
      var ol = h('ol', { class: 'ranklist' }, order.map(function (text) {
        var t = ISE.tile(text); t.setAttribute('data-drop', ''); return h('li', null, t);
      }));
      var check = h('button', { class: 'btn primary', onclick: submit }, 'Check');
      var result = h('div'), done = false;
      var root = h('section', { class: 'card panel board' },
        h('p', { class: 'eyebrow' }, 'List ' + (i + 1) + ' of ' + list.length),
        h('h2', { class: 'prompt' }, r.prompt),
        h('p', { class: 'bank-label' }, 'Drag an item to its place, or tap an item and then tap where it goes.'),
        ol, result, h('div', { class: 'actions' }, check));

      ISE.dnd(root, { onDrop: function (t, place) {
        if (place.hasAttribute('data-tile')) ISE.insertAt(t.parentElement, place.parentElement);
      } });
      function submit() {
        if (done) return next();
        done = true;
        root.classList.add('locked');
        root.querySelector('.bank-label').hidden = true;
        var got = 0;
        [].forEach.call(ol.children, function (li, k) {
          var t = li.firstChild, ok = t.textContent === right[k];
          t.classList.add(ok ? 'is-right' : 'is-wrong');
          if (ok) got++; else li.append(h('span', { class: 'fix' }, 'Goes at number ' + (right.indexOf(t.textContent) + 1)));
          ctx.mark(ok, ok ? null : { prompt: r.prompt + ' (number ' + (k + 1) + ')', answer: right[k], given: t.textContent });
        });
        ISE.flash(ol, got === right.length);
        result.replaceChildren(ISE.explain(got === right.length, got + ' of ' + right.length + ' in the right place.', ''));
        check.textContent = i === list.length - 1 ? 'See results' : 'Next';
      }
      function next() { if (++i < list.length) show(); else ctx.finish(); }
      ctx.onKey(function (e) { if (done && (e.key === 'Enter' || e.key === 'ArrowRight')) next(); });
      ctx.show(root);
    }
  }
});
