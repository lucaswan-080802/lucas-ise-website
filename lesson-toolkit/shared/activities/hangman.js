/* Hangman: guess each vocab word letter by letter (content.vocab).
   The clue is definition_en; "Vietnamese" shows meaning_vi. 7 wrong letters allowed. */
ISE.register('hangman', {
  start: function (ctx) {
    var h = ISE.h, list = ctx.items, i = 0, MAX = 7;
    var ART = '<svg viewBox="0 0 120 130" aria-hidden="true" fill="none" stroke="#1E201F" stroke-width="5" stroke-linecap="round">' +
      '<g class="p"><path d="M12 122h60M28 122V10"/></g><g class="p"><path d="M28 10h52M80 10v16"/></g>' +
      '<g class="p"><circle cx="80" cy="38" r="12" fill="#F6CC16"/></g><g class="p"><path d="M80 50v34"/></g>' +
      '<g class="p"><path d="M80 60l-16 12"/></g><g class="p"><path d="M80 60l16 12"/></g><g class="p"><path d="M80 84l-13 22M80 84l13 22"/></g></svg>';
    ctx.setTotal(list.length);
    show();

    function show() {
      var v = list[i], word = v.word.toUpperCase(), wrong = 0, over = false, tried = {};
      var cells = word.split('').map(function (c) {
        return /[A-Z]/.test(c) ? h('span', { class: 'hm-l' }) : h('span', { class: 'hm-sp' }, c === ' ' ? '' : c);
      });
      var art = h('div', { class: 'hm-art' });
      art.innerHTML = ART;
      var parts = art.querySelectorAll('.p');
      var left = h('span', { class: 'chip' }, MAX + ' tries left');
      var vi = h('button', { class: 'chip', onclick: function () { vi.textContent = v.meaning_vi; vi.classList.add('shown'); } }, 'Vietnamese');
      var keys = {}, box = h('div');
      var next = h('button', { class: 'btn primary', hidden: true, onclick: go }, i === list.length - 1 ? 'See results' : 'Next');
      var pad = h('div', { class: 'hm-keys' }, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (L) {
        return (keys[L] = h('button', { class: 'hm-key', onclick: function () { guess(L); } }, L));
      }));

      function guess(L) {
        if (over || tried[L]) return;
        tried[L] = true;
        keys[L].disabled = true;
        if (word.indexOf(L) >= 0) {
          keys[L].classList.add('is-right');
          word.split('').forEach(function (c, k) { if (c === L) cells[k].textContent = c; });
          ISE.flash(null, true);
          if (word.split('').every(function (c) { return !/[A-Z]/.test(c) || tried[c]; })) end(true);
        } else {
          keys[L].classList.add('is-wrong');
          parts[wrong++].classList.add('on');
          left.textContent = (MAX - wrong) + ' tries left';
          ISE.flash(art, false);
          if (wrong >= MAX) end(false);
        }
      }
      function end(ok) {
        over = true;
        word.split('').forEach(function (c, k) { if (/[A-Z]/.test(c) && !tried[c]) { cells[k].textContent = c; cells[k].classList.add('miss'); } });
        pad.classList.add('locked');
        ctx.mark(ok, ok ? null : { prompt: v.definition_en, answer: v.word });
        box.replaceChildren(ISE.explain(ok, ok ? 'Well done!' : ISE.answerIs(v.word), v.example ? '“' + v.example + '”' : ''));
        next.hidden = false;
        next.focus({ preventScroll: true });
      }
      function go() { if (++i < list.length) show(); else ctx.finish(); }

      ctx.onKey(function (e) {
        var L = e.key.toUpperCase();
        if (over && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); go(); }
        else if (/^[A-Z]$/.test(L)) guess(L);
      });
      ctx.show(h('section', { class: 'card panel hangman' },
        h('p', { class: 'eyebrow' }, 'Word ' + (i + 1) + ' of ' + list.length),
        h('div', { class: 'hm-top' }, art, h('div', null,
          h('p', { class: 'hm-clue' }, v.definition_en),
          h('div', { class: 'helpers' }, left, vi))),
        h('div', { class: 'hm-word' }, cells),
        pad, box, h('div', { class: 'actions' }, next)));
    }
  }
});
