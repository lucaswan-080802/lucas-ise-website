/* Maze chase: content.questions. Run into the corner zone (A–D) with the right answer.
   Move with arrow keys / WASD, a swipe on the maze, or the on-screen pad.
   Chasers cost a life; they cannot enter the answer zones. */
ISE.register('maze', {
  start: function (ctx) {
    var h = ISE.h, qs = ctx.items, qi = 0, life = ISE.lives(3), paused = true;
    var MAP = ['###########', '#AA.....BB#', '#AA.#.#.BB#', '#.#.....#.#', '#...###...#', '#.#.....#.#',
      '#...#P#...#', '#.#.....#.#', '#...###...#', '#.#.....#.#', '#CC.#.#.DD#', '#CC.....DD#', '###########'];
    var W = 11, H = 13, DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var q, opts, answer;
    ctx.setTotal(qs.length);

    var padBtn = function (d, label) {
      return h('button', { class: 'mz-btn mz-' + d, 'aria-label': d, onpointerdown: function (e) { e.preventDefault(); want(d); } }, label);
    };
    var g = ISE.arena(ctx, {
      eyebrow: 'Maze chase · run to the right answer', className: 'maze', hud: [life.el],
      below: h('div', { class: 'mz-pad' }, padBtn('left', '◀'), padBtn('up', '▲'), padBtn('down', '▼'), padBtn('right', '▶'))
    });
    g.field.style.setProperty('--w', W);
    MAP.forEach(function (row, y) {
      row.split('').forEach(function (c, x) {
        var zone = 'ABCD'.indexOf(c) >= 0;
        var label = zone && (x === 1 || x === 8) && (y === 1 || y === 10);
        g.field.append(h('div', { class: 'mz-cell ' + (c === '#' ? 'wall' : zone ? 'zone z' + c : 'path'), 'data-z': zone ? c : null }, label ? c : ''));
      });
    });
    function sprite(cls) { var el = h('div', { class: 'mz-sprite ' + cls }); g.field.append(el); return el; }
    var player = { el: sprite('mz-player'), dir: null, want: null };
    var chasers = [{ el: sprite('mz-chaser') }, { el: sprite('mz-chaser two') }];

    function place(s, x, y) { s.x = x; s.y = y; s.el.style.left = (x / W * 100) + '%'; s.el.style.top = (y / H * 100) + '%'; }
    function reset() {
      player.dir = player.want = null;
      [player].concat(chasers).forEach(function (s) { s.el.classList.add('jump'); });
      place(player, 5, 6); place(chasers[0], 5, 1); place(chasers[1], 5, 11);
      grace = 1.5; // chasers wait a moment after every start
      setTimeout(function () { [player].concat(chasers).forEach(function (s) { s.el.classList.remove('jump'); }); }, 30);
    }
    function open(x, y, chaser) {
      var c = MAP[y] && MAP[y][x];
      if (!c || c === '#') return false;
      var z = 'ABCD'.indexOf(c);
      return z < 0 || (!chaser && z < opts.length);
    }
    function want(d) { player.want = DIRS[d]; if (paused) return; }

    function ask() {
      q = qs[qi];
      opts = ISE.shuffle(q.options).slice(0, 4);
      answer = typeof q.answer === 'number' ? q.options[q.answer] : q.answer;
      g.field.querySelectorAll('.zone').forEach(function (z) { z.classList.toggle('off', 'ABCD'.indexOf(z.dataset.z) >= opts.length); });
      g.prompt.replaceChildren(h('p', { class: 'gp-q' }, (qi + 1) + '. ', ISE.rich(q.prompt)),
        h('ol', { class: 'mz-legend' }, opts.map(function (o, k) { return h('li', null, h('b', null, 'ABCD'[k]), o); })));
      reset();
      paused = false;
    }
    function answered(k) {
      paused = true;
      var ok = opts[k] === answer;
      ISE.flash(g.field, ok);
      ctx.mark(ok, ok ? null : { prompt: q.prompt, answer: answer, given: opts[k] });
      g.prompt.append(ISE.explain(ok, ok ? 'Correct.' : ISE.answerIs(answer), q.explanation));
      setTimeout(next, ok ? 1100 : 2200);
    }
    function next() { if (++qi < qs.length) ask(); else ctx.finish(); }
    function caught() {
      paused = true;
      if (life.lose() === 0) {
        for (; qi < qs.length; qi++) ctx.mark(false, { prompt: qs[qi].prompt, answer: typeof qs[qi].answer === 'number' ? qs[qi].options[qs[qi].answer] : qs[qi].answer });
        return setTimeout(ctx.finish, 700);
      }
      setTimeout(function () { reset(); paused = false; }, 700);
    }

    var tp = 0, tc = 0, grace = 0;
    ISE.loop(function (dt) {
      if (paused) return;
      tp += dt; tc += dt;
      if (tp >= 0.17) {
        tp = 0;
        if (player.want && open(player.x + player.want[0], player.y + player.want[1])) player.dir = player.want;
        if (player.dir && open(player.x + player.dir[0], player.y + player.dir[1])) place(player, player.x + player.dir[0], player.y + player.dir[1]);
        var z = 'ABCD'.indexOf(MAP[player.y][player.x]);
        if (z >= 0) return answered(z);
      }
      grace -= dt;
      if (grace <= 0 && tc >= 0.42) {
        tc = 0;
        chasers.forEach(function (c) {
          var moves = Object.keys(DIRS).map(function (k) { return DIRS[k]; }).filter(function (d) {
            return open(c.x + d[0], c.y + d[1], true) && !(c.dir && d[0] === -c.dir[0] && d[1] === -c.dir[1]);
          });
          if (!moves.length) moves = [[-c.dir[0], -c.dir[1]]];
          var d = Math.random() < 0.45 ? moves.sort(function (a, b) {
            return Math.abs(c.x + a[0] - player.x) + Math.abs(c.y + a[1] - player.y) - Math.abs(c.x + b[0] - player.x) - Math.abs(c.y + b[1] - player.y);
          })[0] : moves[Math.floor(Math.random() * moves.length)];
          c.dir = d;
          place(c, c.x + d[0], c.y + d[1]);
        });
      }
      if (chasers.some(function (c) { return c.x === player.x && c.y === player.y; })) caught();
    });

    var KEYS = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    ctx.onKey(function (e) { var d = KEYS[e.key.toLowerCase()]; if (d) { e.preventDefault(); want(d); } });
    var sx, sy;
    g.field.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    g.field.addEventListener('pointerup', function (e) {
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      want(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    ask();
  }
});
