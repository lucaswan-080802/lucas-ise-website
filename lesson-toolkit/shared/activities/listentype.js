/* Listen and type: hear a short sentence (browser text-to-speech), type the answer (content.listening).
   Item: { say: "text to speak", task: "Type the price", answer: "315", alt: ["£315"], unit: "£" }
   Two tries per item. The voice is synthetic practice audio and is labelled as such. */
ISE.register('listentype', {
  start: function (ctx) {
    var h = ISE.h, list = ctx.items, i = 0;
    var voice = null;
    function pickVoice() {
      if (!('speechSynthesis' in window)) return;
      var vs = speechSynthesis.getVoices();
      voice = vs.filter(function (v) { return /^en-GB/i.test(v.lang); })[0] ||
              vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
    }
    if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
    function say(text, rate) {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : 'en-GB'; if (voice) u.voice = voice;
      u.rate = rate || 0.92;
      speechSynthesis.speak(u);
    }
    ctx.setTotal(list.length);
    show();

    function show() {
      var v = list[i], tries = 0, done = false, plays = 0;
      var accepted = [v.answer].concat(v.alt || []).map(ISE.norm);
      var input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off',
        spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Your answer', placeholder: 'Type what you hear' });
      var check = h('button', { class: 'btn primary', type: 'submit' }, 'Check');
      var box = h('div');
      var play = h('button', { class: 'btn', type: 'button', onclick: function () { plays++; say(v.say); input.focus(); } }, '▶ Play');
      var slow = h('button', { class: 'chip', type: 'button', onclick: function () { plays++; say(v.say, 0.7); input.focus(); } }, 'Slower');
      var form = h('form', { class: 'answer-row', onsubmit: submit },
        v.unit && h('span', { class: 'unit', style: 'align-self:center;font-weight:800;font-size:1.2em' }, v.unit), input, check);

      function submit(e) {
        e.preventDefault();
        if (done) return next();
        var given = input.value.trim();
        if (!given) return input.focus();
        var ok = accepted.indexOf(ISE.norm(given)) >= 0 || accepted.indexOf(ISE.norm((v.unit || '') + given)) >= 0;
        tries++;
        if (!ok && tries < 2) {
          ISE.flash(form, false);
          box.replaceChildren(ISE.explain(false, 'Not quite. Listen again and try once more.', ''));
          input.select();
          return;
        }
        done = true;
        input.readOnly = true;
        input.classList.add(ok ? 'is-right' : 'is-wrong');
        ISE.flash(form, ok);
        ctx.mark(ok, ok ? null : { prompt: v.task + ' · “' + v.say + '”', answer: v.answer, given: given });
        box.replaceChildren(ISE.explain(ok, ok ? 'Correct.' : ISE.answerIs(v.answer), 'You heard: “' + v.say + '”' + (v.tip ? ' ' + v.tip : '')));
        check.textContent = i === list.length - 1 ? 'See results' : 'Next';
      }
      function next() { if (++i < list.length) show(); else ctx.finish(); }

      ctx.onKey(function (e) { if (done && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); next(); } });

      ctx.show(h('section', { class: 'card panel' },
        h('p', { class: 'eyebrow' }, 'Question ' + (i + 1) + ' of ' + list.length + ' · Synthetic practice audio'),
        h('h2', { class: 'prompt' }, v.task),
        ('speechSynthesis' in window)
          ? h('div', { class: 'helpers' }, play, slow)
          : h('p', null, 'This browser cannot play the practice audio. Please open the page in Chrome, Edge or Safari.'),
        form, box,
        h('p', { class: 'eyebrow', style: 'margin-top:12px;opacity:.75' }, 'The voice is computer-generated practice audio, not an IELTS recording.')));
      input.focus({ preventScroll: true });
    }
  }
});
