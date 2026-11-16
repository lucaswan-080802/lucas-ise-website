/* Open the box: numbered boxes, each hiding one quiz question (content.questions).
   Open any box, answer, come back to the boxes. Keys 1–9 open boxes. */
ISE.register('openbox', {
  start: function (ctx) {
    var h = ISE.h, qs = ctx.items, state = qs.map(function () { return null; });
    ctx.setTotal(qs.length);
    boxes();

    function boxes() {
      ctx.onKey(function (e) { var k = +e.key; if (k >= 1 && k <= qs.length && state[k - 1] == null) open(k - 1); });
      ctx.show(h('section', { class: 'card panel' },
        h('p', { class: 'eyebrow' }, 'Open a box and answer the question'),
        h('div', { class: 'boxes-grid' }, qs.map(function (_, i) {
          var st = state[i];
          return h('button', { class: 'box' + (st == null ? '' : st ? ' opened is-right' : ' opened is-wrong'),
            disabled: st != null, onclick: function () { open(i); }, 'aria-label': 'Box ' + (i + 1) },
            st == null ? i + 1 : st ? '✓' : '✗');
        }))));
    }
    function open(i) {
      var q = qs[i], sub = Object.create(ctx);
      sub.mark = function (ok, m) { state[i] = ok; ctx.mark(ok, m); };
      var left = state.filter(function (s) { return s == null; }).length;
      ISE.ask(sub, {
        eyebrow: 'Box ' + (i + 1),
        prompt: q.prompt,
        options: ISE.shuffle(q.options),
        answer: typeof q.answer === 'number' ? q.options[q.answer] : q.answer,
        explanation: q.explanation,
        nextLabel: left === 1 ? 'See results' : 'Back to the boxes'
      }, function () { if (state.some(function (s) { return s == null; })) boxes(); else ctx.finish(); });
    }
  }
});
