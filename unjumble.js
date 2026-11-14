/* Unjumble and Word magnets: put the words of content.sentences[].full in order.
   Tap a word to move it between the bank and the answer line, or drag to reorder.
   Word magnets (id "magnets") adds two extra words, from other sentences, that are not needed. */
function unjumble(ctx) {
  var h = ISE.h, list = ctx.items, i = 0, magnets = ctx.id === 'magnets';
  var pool = [].concat.apply([], list.map(function (s) { return s.full.replace(/[.?!,]/g, '').split(/\s+/); }));
  ctx.setTotal(list.length);
  show();

  function show() {
    var full = list[i].full.trim();
    var end = (full.match(/[.?!]+$/) || [''])[0];
    var words = full.slice(0, full.length - end.length).split(/\s+/);
    var lower = words.map(function (w) { return w.toLowerCase(); });
    var extra = !magnets ? [] : ISE.shuffle(pool.filter(function (w) { return lower.indexOf(w.toLowerCase()) < 0; }))
      .filter(function (w, k, a) { return a.indexOf(w) === k; }).slice(0, 2);
    var order = ISE.shuffle(words);
    for (var tries = 0; order.join(' ') === words.join(' ') && words.length > 1 && tries < 9; tries++) order = ISE.shuffle(words);
    order = magnets ? ISE.shuffle(order.concat(extra)) : order;

    var line = h('div', { class: 'line', 'data-drop': '' });
    var bank = h('div', { class: 'bank', 'data-drop': '' }, order.map(function (w) {
      var t = ISE.tile(w); t.setAttribute('data-drop', ''); return t;
    }));
    var check = h('button', { class: 'btn primary', disabled: true, onclick: submit }, 'Check');
    var result = h('div'), done = false;
    var root = h('section', { class: 'card panel board' + (magnets ? ' magnets' : '') },
      h('p', { class: 'eyebrow' }, 'Sentence ' + (i + 1) + ' of ' + list.length + (magnets ? ' · Build the sentence' : ' · Put the words in order')),
      h('div', { class: 'line-wrap' }, line, end && h('span', { class: 'end' }, end)),
      h('p', { class: 'bank-label' }, magnets
        ? 'Two words are not needed. Tap or drag the words onto the line.'
        : 'Tap the words in order. Tap a word again to send it back.'),
      bank, result, h('div', { class: 'actions' }, check));

    function update() { check.disabled = magnets ? !line.children.length : bank.children.length > 0; }
    ISE.dnd(root, {
      onTap: function (t) { (t.parentElement === bank ? line : bank).append(t); update(); },
      onDrop: function (t, place) {
        if (place.hasAttribute('data-tile')) ISE.insertAt(t, place); else place.append(t);
        update();
      }
    });
    function submit() {
      if (done) return next();
      done = true;
      root.classList.add('locked');
      var given = [].map.call(line.children, function (t) { return t.textContent; }).join(' ');
      var ok = ISE.norm(given) === ISE.norm(words.join(' '));
      line.classList.add(ok ? 'is-right' : 'is-wrong');
      bank.hidden = true;
      root.querySelector('.bank-label').hidden = true;
      ISE.flash(line, ok);
      ctx.mark(ok, ok ? null : { prompt: order.join(' / '), answer: full, given: given + end });
      result.replaceChildren(ISE.explain(ok, ok ? 'Correct.' : ISE.answerIs(full), ''));
      check.textContent = i === list.length - 1 ? 'See results' : 'Next';
    }
    function next() { if (++i < list.length) show(); else ctx.finish(); }
    ctx.onKey(function (e) { if (done && (e.key === 'Enter' || e.key === 'ArrowRight')) next(); });
    ctx.show(root);
  }
}
ISE.register('unjumble', { start: unjumble });
ISE.register('magnets', { start: unjumble });
