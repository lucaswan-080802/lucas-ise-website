/* Flying fruit: content.questions. The answers are tossed up across the screen;
   tap the right one before it falls. A wrong tap costs a life. */
ISE.register('fruit', {
  start: function (ctx) {
    var h = ISE.h, qs = ctx.items, qi = 0, life = ISE.lives(3), flying = [], queue = [], paused = true, wait = 0, q, answer;
    ctx.setTotal(qs.length);
    var g = ISE.arena(ctx, { eyebrow: 'Flying fruit · tap the right answer', className: 'orchard', hud: [life.el] });

    function ask() {
      q = qs[qi];
      answer = typeof q.answer === 'number' ? q.options[q.answer] : q.answer;
      g.prompt.replaceChildren(h('p', { class: 'gp-q' }, (qi + 1) + '. ', ISE.rich(q.prompt)));
      flying.forEach(function (f) { f.el.remove(); });
      flying = []; queue = [];
      wait = 0.3;
      paused = false;
    }
    function toss() {
      if (!queue.length) queue = ISE.shuffle(q.options);
      var text = queue.pop(), w = g.field.clientWidth, H = g.field.clientHeight;
      var el = h('button', { class: 'fruit f' + (q.options.indexOf(text) % 4), tabindex: '-1' }, text);
      var f = { el: el, text: text, x: w * (0.1 + Math.random() * 0.45), y: H + 10, vx: (Math.random() - 0.5) * w * 0.25, vy: -Math.sqrt(2 * H * 1.3 * H * (0.55 + Math.random() * 0.25)) };
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(f); });
      g.field.append(el);
      flying.push(f);
    }
    function tap(f) {
      if (paused) return;
      paused = true;
      var ok = f.text === answer;
      f.el.classList.add(ok ? 'is-right' : 'is-wrong');
      ISE.flash(f.el, ok);
      ctx.mark(ok, ok ? null : { prompt: q.prompt, answer: answer, given: f.text });
      g.prompt.append(ISE.explain(ok, ok ? 'Correct.' : ISE.answerIs(answer), q.explanation));
      if (!ok && life.lose() === 0) {
        for (qi++; qi < qs.length; qi++) ctx.mark(false, { prompt: qs[qi].prompt, answer: qs[qi].options[qs[qi].answer] || qs[qi].answer });
        return setTimeout(ctx.finish, 1200);
      }
      setTimeout(function () { if (++qi < qs.length) ask(); else ctx.finish(); }, ok ? 1100 : 2300);
    }

    ISE.loop(function (dt) {
      if (paused) return;
      var H = g.field.clientHeight, grav = 1.3 * H;
      wait -= dt;
      if (wait <= 0 && flying.length < 3) { toss(); wait = 1.1; }
      flying = flying.filter(function (f) {
        f.vy += grav * dt; f.x += f.vx * dt; f.y += f.vy * dt;
        f.x = Math.max(0, Math.min(g.field.clientWidth - f.el.offsetWidth, f.x));
        f.el.style.transform = 'translate(' + f.x + 'px,' + f.y + 'px)';
        if (f.vy > 0 && f.y > H + 20) { f.el.remove(); return false; }
        return true;
      });
    });
    ask();
  }
});
