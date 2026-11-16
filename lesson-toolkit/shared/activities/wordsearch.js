/* Wordsearch: the grid is generated from content.vocab words (spaces removed).
   Drag across a word, or tap its first and last letter.
   settings.wordsearch.clues: "word" (default) or "meaning_vi" to list meanings instead. */
ISE.register('wordsearch', {
  start: function (ctx) {
    var h = ISE.h, clue = ctx.settings.clues || 'word';
    var seen = {}, words = ctx.items.map(function (v) {
      return { v: v, key: v.word.toUpperCase().replace(/[^A-Z]/g, '') };
    }).filter(function (w) { return w.key.length > 1 && !seen[w.key] && (seen[w.key] = true); });
    var size = Math.max(9, Math.max.apply(null, words.map(function (w) { return w.key.length; })) + 1);
    var grid = null;
    while (!(grid = build(size))) size++;
    ctx.setTotal(words.length);

    // Place longest words first in random free spots. Every third word goes diagonally
    // (down-right or up-right); the rest mostly go across or down.
    function build(n) {
      var straight = [[0, 1], [1, 0]], diagonal = [[1, 1], [-1, 1]];
      for (var attempt = 0; attempt < 60; attempt++) {
        var g = [], ok = true;
        words.slice().sort(function (a, b) { return b.key.length - a.key.length; }).forEach(function (w, wi) {
          if (!ok) return;
          var dirs = wi % 3 === 1 || Math.random() < 0.15 ? diagonal : straight;
          for (var t = 0; t < 200; t++) {
            var d = dirs[Math.floor(Math.random() * dirs.length)], L = w.key.length;
            var r0 = d[0] < 0 ? L - 1 : 0, rN = n - (d[0] > 0 ? L - 1 : 0);
            var r = r0 + Math.floor(Math.random() * (rN - r0)), c = Math.floor(Math.random() * (n - d[1] * (L - 1)));
            var fits = true;
            for (var k = 0; k < L && fits; k++) { var x = g[(r + d[0] * k) * n + c + d[1] * k]; fits = !x || x === w.key[k]; }
            if (!fits) continue;
            for (k = 0; k < L; k++) g[(r + d[0] * k) * n + c + d[1] * k] = w.key[k];
            return;
          }
          ok = false;
        });
        if (ok) {
          for (var i = 0; i < n * n; i++) if (!g[i]) g[i] = 'ABCDEFGHIKLMNOPRSTUWY'[Math.floor(Math.random() * 21)];
          return g;
        }
      }
      return null;
    }

    var cells = grid.map(function (ch, i) { return h('span', { class: 'ws-cell', 'data-i': i }, ch); });
    var board = h('div', { class: 'ws-grid', style: '--n:' + size }, cells);
    var chips = words.map(function (w) {
      return h('li', { class: 'chip' }, clue === 'word' ? w.v.word : w.v[clue] || w.v.word);
    });
    var finish = h('button', { class: 'btn', onclick: end }, 'I’m done');
    ctx.show(h('section', { class: 'card panel wordsearch' },
      h('p', { class: 'eyebrow' }, 'Find ' + words.length + ' words · drag across a word, or tap its first and last letter'),
      board, h('ul', { class: 'ws-words' }, chips), h('div', { class: 'actions' }, finish)));

    function rc(el) { var i = +el.dataset.i; return [Math.floor(i / size), i % size]; }
    function line(a, b) {
      var p = rc(a), q = rc(b), dr = q[0] - p[0], dc = q[1] - p[1];
      if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return null;
      var len = Math.max(Math.abs(dr), Math.abs(dc)), out = [];
      for (var k = 0; k <= len; k++) out.push(cells[(p[0] + Math.sign(dr) * k) * size + p[1] + Math.sign(dc) * k]);
      return out;
    }
    function paint(list) {
      cells.forEach(function (c) { c.classList.remove('sel'); });
      (list || []).forEach(function (c) { c.classList.add('sel'); });
    }
    function at(e) { var el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest('.ws-cell'); }

    var start = null, anchor = null, found = 0;
    board.addEventListener('pointerdown', function (e) {
      var c = at(e);
      if (!c) return;
      start = c;
      try { board.setPointerCapture(e.pointerId); } catch (err) {}
      paint(anchor ? line(anchor, c) || [c] : [c]);
    });
    board.addEventListener('pointermove', function (e) {
      if (!start) return;
      var c = at(e), l = c && line(start, c);
      if (l) paint(l);
    });
    function up(e) {
      if (!start) return;
      var c = (e.type === 'pointerup' && at(e)) || start, s = start;
      start = null;
      if (c !== s) { anchor = null; return check(line(s, c)); }
      if (anchor && anchor !== c) { var a = anchor; anchor = null; return check(line(a, c)); }
      anchor = anchor === c ? null : c;
      paint(anchor ? [anchor] : []);
    }
    board.addEventListener('pointerup', up);
    board.addEventListener('pointercancel', up);

    function check(list) {
      paint([]);
      if (!list) return;
      var str = list.map(function (c) { return c.textContent; }).join('');
      var back = str.split('').reverse().join('');
      var k = words.findIndex(function (w) { return !w.found && (w.key === str || w.key === back); });
      if (k < 0) {
        list.forEach(function (c) { c.classList.add('miss'); });
        setTimeout(function () { list.forEach(function (c) { c.classList.remove('miss'); }); }, 350);
        return;
      }
      words[k].found = true;
      list.forEach(function (c) { c.classList.add('found'); });
      chips[k].classList.add('done');
      chips[k].textContent = words[k].v.word;
      ISE.flash(chips[k], true);
      ctx.mark(true);
      if (++found === words.length) { finish.disabled = true; setTimeout(ctx.finish, 700); }
    }
    function end() {
      words.forEach(function (w) { if (!w.found) ctx.mark(false, { prompt: w.v.definition_en || w.v.word, answer: w.v.word }); });
      ctx.finish();
    }
  }
});
