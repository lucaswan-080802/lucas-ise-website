/* Gameshow quiz: content.questions against the clock. Faster right answers score more points.
   Lifelines, once per game: 50:50 removes two wrong answers, +15 s adds time.
   settings.gameshow.seconds: time per question (default 20). */
ISE.register('gameshow', {
  start: function (ctx) {
    var h = ISE.h, qs = ctx.items, i = 0, points = 0, secs = ctx.settings.seconds || 20, used = {};
    ctx.setTotal(qs.length);
    show();

    function show() {
      var q = qs[i], left = secs, max = secs;
      var answer = typeof q.answer === 'number' ? q.options[q.answer] : q.answer;
      var bar = h('i'), clock = h('span', { class: 'gs-clock' }, secs), gain = h('span', { class: 'gs-points' }, points + ' pts');
      var fifty = h('button', { class: 'chip', disabled: used.fifty, onclick: fiftyFifty }, '50:50');
      var more = h('button', { class: 'chip', disabled: used.more, onclick: addTime }, '+15 s');
      var api = ISE.ask(ctx, {
        eyebrow: 'Question ' + (i + 1) + ' of ' + qs.length,
        prompt: q.prompt, options: ISE.shuffle(q.options), answer: answer, explanation: q.explanation,
        last: i === qs.length - 1,
        onAnswer: function (ok) {
          fifty.disabled = more.disabled = true;
          if (!ok) return;
          var won = 100 + Math.round(left * 10);
          points += won;
          gain.textContent = '+' + won + ' · ' + points + ' pts';
          gain.classList.add('up');
        }
      }, function () { if (++i < qs.length) show(); else ctx.finish({ note: points + ' points' }); });
      ctx.el.firstChild.prepend(h('div', { class: 'gs-top' }, h('div', { class: 'gs-time' }, bar), clock, gain, fifty, more));

      function fiftyFifty() {
        used.fifty = fifty.disabled = true;
        ISE.shuffle(api.buttons.filter(function (b) { return b.lastChild.textContent !== answer; }))
          .slice(0, 2).forEach(function (b) { b.disabled = true; b.classList.add('is-dim'); });
      }
      function addTime() { used.more = more.disabled = true; left += 15; max = Math.max(max, left); }

      ISE.loop(function (dt) {
        if (api.locked()) return false;
        left = Math.max(0, left - dt);
        bar.style.width = (left / max * 100) + '%';
        clock.textContent = Math.ceil(left);
        clock.classList.toggle('low', left < 5);
        if (left <= 0) { api.pick(-1); return false; }
      });
    }
  }
});
