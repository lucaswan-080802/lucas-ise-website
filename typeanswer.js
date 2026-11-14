/* Type the answer: read the English definition, type the word (content.vocab).
   Two tries per word. "Hint" shows the next letter, "Vietnamese" shows meaning_vi.
   Optional vocab field alt: ["other accepted answer"]. */
ISE.register('typeanswer', {
  start: function (ctx) {
    var h = ISE.h, list = ctx.items, i = 0;
    ctx.setTotal(list.length);
    show();

    function show() {
      var v = list[i], tries = 0, shown = 0, done = false;
      var accepted = [v.word].concat(v.alt || []).map(ISE.norm);
      var letters = v.word.split('');
      var boxes = h('div', { class: 'boxes', 'aria-label': letters.length + ' letters' },
        letters.map(function (c) { return h('span', { class: c === ' ' ? 'sp' : '' }); }));
      var input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off',
        spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Your answer', placeholder: 'Type the word' });
      var check = h('button', { class: 'btn primary', type: 'submit' }, 'Check');
      var box = h('div');
      var vi = h('button', { class: 'chip', type: 'button', onclick: function () { vi.textContent = v.meaning_vi; vi.disabled = true; vi.classList.add('shown'); } }, 'Vietnamese');
      var hint = h('button', { class: 'chip', type: 'button', onclick: addHint }, 'Hint');
      var form = h('form', { class: 'answer-row', onsubmit: submit }, input, check);

      function paintBoxes(all) {
        var n = 0;
        letters.forEach(function (c, k) {
          if (c === ' ') return;
          boxes.children[k].textContent = all || n++ < shown ? c : '';
        });
      }
      function addHint() {
        if (done) return;
        shown = Math.min(shown + 1, letters.filter(function (c) { return c !== ' '; }).length);
        paintBoxes(); input.focus();
      }
      function submit(e) {
        e.preventDefault();
        if (done) return next();
        var given = input.value.trim();
        if (!given) return input.focus();
        var ok = accepted.indexOf(ISE.norm(given)) >= 0;
        tries++;
        if (!ok && tries < 2) {
          ISE.flash(form, false);
          box.replaceChildren(ISE.explain(false, 'Not quite. Try once more.', ''));
          input.select();
          return;
        }
        done = true;
        paintBoxes(true);
        input.readOnly = true;
        input.classList.add(ok ? 'is-right' : 'is-wrong');
        ISE.flash(form, ok);
        ctx.mark(ok, ok ? null : { prompt: v.definition_en, answer: v.word, given: given });
        box.replaceChildren(ISE.explain(ok, ok ? 'Correct.' : ISE.answerIs(v.word), v.example ? '“' + v.example + '”' : ''));
        check.textContent = i === list.length - 1 ? 'See results' : 'Next';
        hint.disabled = true;
      }
      function next() { if (++i < list.length) show(); else ctx.finish(); }

      ctx.onKey(function (e) { if (done && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); next(); } });

      ctx.show(h('section', { class: 'card panel' },
        h('p', { class: 'eyebrow' }, 'Word ' + (i + 1) + ' of ' + list.length),
        v.image && h('img', { class: 'fimg', src: v.image, alt: '' }),
        h('h2', { class: 'prompt' }, v.definition_en),
        boxes,
        h('div', { class: 'helpers' }, hint, vi),
        form, box));
      paintBoxes();
      input.focus({ preventScroll: true });
    }
  }
});
