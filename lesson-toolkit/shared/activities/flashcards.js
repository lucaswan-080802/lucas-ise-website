/* Flash cards: content.vocab. Tap to flip, then "Got it" or "Not yet".
   "Not yet" cards come back at the end. Score = cards known the first time. */
ISE.register('flashcards', {
  start: function (ctx) {
    var h = ISE.h, deck = ctx.items.slice(), again = [], round = 1, shown = 0;
    ctx.setTotal(deck.length);
    show();

    function show() {
      if (!deck.length) {
        if (!again.length) return ctx.finish();
        deck = ISE.shuffle(again); again = []; round++;
      }
      var v = deck[0], open = false;
      // settings.flashcards.mixed: every other card starts from the meaning (recall the word).
      var flipSide = ctx.settings.mixed && shown++ % 2 === 1;
      var wordSide = [
        v.image && h('img', { class: 'fimg', src: v.image, alt: '' }),
        h('span', { class: 'chip' }, 'Word'),
        h('p', { class: 'word' }, v.word)];
      var meaningSide = [
        h('span', { class: 'chip' }, 'Meaning'),
        h('p', { class: 'vi', lang: 'vi' }, v.meaning_vi),
        v.definition_en && h('p', { class: 'def' }, v.definition_en)];
      if (flipSide) wordSide.push(v.example && h('p', { class: 'ex' }, ISE.highlight(v.example, v.word)));
      else meaningSide.push(v.example && h('p', { class: 'ex' }, ISE.highlight(v.example, v.word)));
      var card = h('div', { class: 'fcard', role: 'button', tabindex: '0', 'aria-label': 'Flip card', onclick: flip },
        h('div', { class: 'face f-front' }, flipSide ? meaningSide : wordSide,
          h('span', { class: 'hint' }, flipSide ? 'Say the word, then tap to flip' : 'Tap to flip')),
        h('div', { class: 'face f-back', 'aria-hidden': 'true' }, flipSide ? wordSide : meaningSide));
      var no = h('button', { class: 'btn', onclick: function () { rate(false); } }, 'Not yet');
      var yes = h('button', { class: 'btn primary', onclick: function () { rate(true); } }, 'Got it');
      var flipBtn = h('button', { class: 'btn dark', onclick: flip }, 'Flip');
      no.hidden = yes.hidden = true;

      function flip() {
        open = !open;
        card.classList.toggle('open', open);
        card.children[0].setAttribute('aria-hidden', open);
        card.children[1].setAttribute('aria-hidden', !open);
        flipBtn.hidden = true; no.hidden = yes.hidden = false;
      }
      function rate(ok) {
        if (!ok) again.push(v);
        if (round === 1) ctx.mark(ok, ok ? null : { prompt: v.word, answer: v.meaning_vi });
        ISE.flash(null, ok);
        deck.shift();
        show();
      }

      ctx.onKey(function (e) {
        var k = e.key.toLowerCase();
        if (k === ' ' || k === 'enter') { e.preventDefault(); flip(); }
        else if (k === 's') ISE.speak(v.word);
        else if (!no.hidden && (k === 'arrowright' || k === '1')) rate(true);
        else if (!no.hidden && (k === 'arrowleft' || k === '2')) rate(false);
      });

      ctx.show(h('section', { class: 'flashcards' },
        h('p', { class: 'eyebrow' }, round === 1 ? 'Card ' + (ctx.items.length - deck.length + 1) + ' of ' + ctx.items.length
          : 'Review round · ' + deck.length + ' left'),
        card,
        h('div', { class: 'actions' },
          ISE.canSpeak && h('button', { class: 'btn', onclick: function () { ISE.speak(v.word + '. ' + (v.example || '')); } }, 'Listen'),
          flipBtn, no, yes)));
    }
  }
});
