/* Balloon pop: content.sorting. Each round names one group: pop only the balloons that belong to it.
   Missed ones float round again; popping a wrong one costs a life. One point per right pop. */
ISE.register('balloon', {
  start: function (ctx) {
    var h = ISE.h, life = ISE.lives(3), rounds = [], ri = 0, rnd, queue = [], up = [], left = 0, paused = true, wait = 0;
    ctx.items.forEach(function (set) {
      var all = [];
      Object.keys(set.groups).forEach(function (g) { set.groups[g].forEach(function (t) { all.push({ text: t, group: g }); }); });
      Object.keys(set.groups).forEach(function (g) { rounds.push({ group: g, all: all }); });
    });
    ctx.setTotal(rounds.reduce(function (n, r) { return n + r.all.filter(function (b) { return b.group === r.group; }).length; }, 0));
    var g = ISE.arena(ctx, { eyebrow: 'Balloon pop · pop only the ones that belong', className: 'balloons', hud: [life.el] });

    function start() {
      rnd = rounds[ri];
      left = rnd.all.filter(function (b) { return b.group === rnd.group; }).length;
      g.prompt.replaceChildren(h('p', { class: 'gp-sub' }, 'Round ' + (ri + 1) + ' of ' + rounds.length + ' · Pop the balloons for'), h('p', { class: 'gp-q' }, rnd.group));
      up.forEach(function (b) { b.el.remove(); });
      up = []; queue = ISE.shuffle(rnd.all); wait = 0;
      paused = false;
    }
    function launch() {
      if (!queue.length) queue = ISE.shuffle(rnd.all.filter(function (b) { return !b.done; }));
      var item = queue.pop();
      if (!item || item.done || up.some(function (b) { return b.item === item; })) return;
      var el = h('button', { class: 'balloon c' + (Math.floor(Math.random() * 4)), tabindex: '-1' }, h('span', null, item.text));
      var b = { el: el, item: item, y: 0, speed: 0.13 + Math.random() * 0.06 };
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); pop(b); });
      g.field.append(el);
      el.style.left = Math.random() * Math.max(0, 100 - el.offsetWidth / g.field.clientWidth * 100) + '%';
      up.push(b);
    }
    function pop(b) {
      if (paused || b.popped) return;
      b.popped = true;
      var ok = b.item.group === rnd.group;
      b.el.classList.add(ok ? 'pop' : 'is-wrong');
      ISE.flash(null, ok);
      setTimeout(function () { b.el.remove(); }, 300);
      up = up.filter(function (x) { return x !== b; });
      if (ok) {
        b.item.done = true;
        ctx.mark(true);
        if (--left === 0) {
          paused = true;
          setTimeout(function () { if (++ri < rounds.length) { rounds[ri].all.forEach(function (x) { x.done = false; }); start(); } else ctx.finish(); }, 700);
        }
      } else if (life.lose() === 0) {
        paused = true;
        var rest = left;
        rounds.slice(ri + 1).forEach(function (r) { rest += r.all.filter(function (x) { return x.group === r.group; }).length; });
        for (var k = 0; k < rest; k++) ctx.mark(false);
        setTimeout(ctx.finish, 800);
      }
    }

    ISE.loop(function (dt) {
      if (paused) return;
      var H = g.field.clientHeight;
      wait -= dt;
      if (wait <= 0 && up.length < 5) { launch(); wait = 1.0; }
      up = up.filter(function (b) {
        b.y += b.speed * H * dt;
        b.el.style.transform = 'translateY(' + (-b.y) + 'px)';
        if (b.y > H + b.el.offsetHeight + 40) { b.el.remove(); return false; } // floated away: it comes back later
        return true;
      });
    });
    start();
  }
});
