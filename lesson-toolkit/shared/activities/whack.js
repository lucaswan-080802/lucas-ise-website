/* Whack-a-mole: content.vocab. Read the meaning, then hit the mole holding that word.
   Hitting a wrong word costs a life. One point per word found. */
ISE.register('whack', {
  start: function (ctx) {
    var h = ISE.h, words = ctx.items, ti = 0, life = ISE.lives(3), clock = 0, since = 0, paused = true, target;
    ctx.setTotal(words.length);
    var g = ISE.arena(ctx, { eyebrow: 'Whack-a-mole · hit the word that matches', className: 'moles', hud: [life.el] });
    var holes = [];
    for (var k = 0; k < 9; k++) (function (k) {
      var sign = h('span', { class: 'sign' });
      var mole = h('button', { class: 'mole', tabindex: '-1', onpointerdown: function (e) { e.preventDefault(); whack(holes[k]); } }, sign);
      var el = h('div', { class: 'hole' }, mole);
      g.field.append(el);
      holes.push({ el: el, sign: sign, word: null, until: 0 });
    })(k);

    function ask() {
      target = words[ti];
      g.prompt.replaceChildren(h('p', { class: 'gp-q' }, target.definition_en), h('p', { class: 'gp-sub', lang: 'vi' }, target.meaning_vi));
      since = 0;
      paused = false;
    }
    function down(hole) { hole.word = null; hole.el.classList.remove('up', 'hit', 'miss'); }
    function whack(hole) {
      if (paused || !hole.word) return;
      if (hole.word === target) {
        hole.el.classList.add('hit');
        paused = true;
        ISE.flash(hole.el, true);
        ctx.mark(true);
        setTimeout(function () { holes.forEach(down); if (++ti < words.length) ask(); else ctx.finish(); }, 600);
      } else {
        hole.el.classList.add('miss');
        ISE.flash(hole.el, false);
        hole.until = Math.min(hole.until, clock + 0.4);
        if (life.lose() === 0) {
          paused = true;
          for (; ti < words.length; ti++) ctx.mark(false, { prompt: words[ti].definition_en, answer: words[ti].word });
          setTimeout(ctx.finish, 800);
        }
      }
    }

    var spawn = 0;
    ISE.loop(function (dt) {
      clock += dt;
      if (paused) return;
      since += dt; spawn -= dt;
      holes.forEach(function (hole) { if (hole.word && clock > hole.until) down(hole); });
      if (spawn > 0) return;
      spawn = Math.max(0.45, 0.8 - ti * 0.03);
      var free = holes.filter(function (hole) { return !hole.word; });
      if (!free.length) return;
      var hole = free[Math.floor(Math.random() * free.length)];
      var showing = holes.some(function (x) { return x.word === target; });
      var pick = !showing && (since > 2 || Math.random() < 0.4) ? target
        : words.filter(function (w) { return w !== target; })[Math.floor(Math.random() * (words.length - 1))];
      if (pick === target) since = 0;
      hole.word = pick;
      hole.sign.textContent = pick.word;
      hole.until = clock + Math.max(1.2, 1.9 - ti * 0.05);
      hole.el.classList.remove('hit', 'miss');
      hole.el.classList.add('up');
    });
    ask();
  }
});
