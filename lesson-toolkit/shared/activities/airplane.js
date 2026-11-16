/* Airplane: content.questions. Each answer flies in on a cloud in its own lane.
   Steer the plane into the right one: tap a lane, or use ↑ / ↓. A wrong cloud costs a life. */
ISE.register('airplane', {
  start: function (ctx) {
    var h = ISE.h, qs = ctx.items, qi = 0, life = ISE.lives(3), lane = 1, clouds = [], paused = true, q, answer;
    ctx.setTotal(qs.length);
    var g = ISE.arena(ctx, { eyebrow: 'Airplane · tap a lane or use ↑ ↓ to fly', className: 'sky', hud: [life.el] });
    var plane = h('div', { class: 'plane' });
    plane.innerHTML = '<svg viewBox="0 0 80 48" aria-hidden="true"><path d="M8 24c0-4 6-7 14-7h34c9 0 16 3 16 7s-7 7-16 7H22c-8 0-14-3-14-7z" fill="#F6CC16" stroke="#1E201F" stroke-width="3"/>' +
      '<path d="M34 18 24 2h9l17 16M34 30 24 46h9l17-16M14 18 8 8h6l8 10" fill="#fff" stroke="#1E201F" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="22" r="3" fill="#1E201F"/></svg>';
    g.field.append(plane);
    var LANES = 4;
    function steer(n) { lane = Math.max(0, Math.min(LANES - 1, n)); plane.style.top = ((lane + 0.5) / LANES * 100) + '%'; }
    steer(1);
    g.field.addEventListener('pointerdown', function (e) {
      var r = g.field.getBoundingClientRect();
      steer(Math.floor((e.clientY - r.top) / r.height * LANES));
    });
    ctx.onKey(function (e) {
      if (e.key === 'ArrowUp') { e.preventDefault(); steer(lane - 1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); steer(lane + 1); }
    });

    function wave() {
      clouds.forEach(function (c) { c.el.remove(); });
      var opts = ISE.shuffle(q.options).slice(0, LANES);
      clouds = opts.map(function (o, k) {
        var el = h('div', { class: 'cloud' }, o);
        el.style.top = ((k + 0.5) / LANES * 100) + '%';
        g.field.append(el);
        return { el: el, lane: k, text: o, x: 110 + Math.random() * 25 };
      });
    }
    function ask() {
      q = qs[qi];
      answer = typeof q.answer === 'number' ? q.options[q.answer] : q.answer;
      g.prompt.replaceChildren(h('p', { class: 'gp-q' }, (qi + 1) + '. ', ISE.rich(q.prompt)));
      wave();
      paused = false;
    }
    function hit(c) {
      paused = true;
      var ok = c.text === answer;
      c.el.classList.add(ok ? 'is-right' : 'is-wrong');
      ISE.flash(plane, ok);
      ctx.mark(ok, ok ? null : { prompt: q.prompt, answer: answer, given: c.text });
      g.prompt.append(ISE.explain(ok, ok ? 'Correct.' : ISE.answerIs(answer), q.explanation));
      if (!ok && life.lose() === 0) {
        for (qi++; qi < qs.length; qi++) ctx.mark(false, { prompt: qs[qi].prompt, answer: qs[qi].options[qs[qi].answer] || qs[qi].answer });
        return setTimeout(ctx.finish, 1200);
      }
      setTimeout(function () { if (++qi < qs.length) ask(); else ctx.finish(); }, ok ? 1200 : 2400);
    }

    ISE.loop(function (dt) {
      if (paused) return;
      var speed = 14 + qi * 0.8; // % of the sky width per second
      clouds.forEach(function (c) {
        c.x -= speed * dt;
        c.el.style.left = c.x + '%';
        if (!paused && c.lane === lane && c.x < 22 && c.x > 2) hit(c);
      });
      if (!paused && clouds.every(function (c) { return c.x < -50; })) wave(); // missed them all: send again
    });
    ask();
  }
});
