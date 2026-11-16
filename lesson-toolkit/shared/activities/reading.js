/* Reading comprehension: content.reading[0] = { title, level, source, passage[], multipleChoice[], vocabMatch[], shortAnswer[], selfCheck[] }.
   Part A multiple choice (instant feedback + evidence), Part B vocabulary in context (choose a meaning),
   Part C short answers (optional, self-assessed against a model answer: nothing is graded automatically).
   The text stays beside the questions on wide screens; on phones a "Reread" button opens it over the questions. */
ISE.register('reading', {
  start: function (ctx) {
    addEventListener('hashchange', function () { document.body.classList.remove('r-locked'); }, { once: true });
    var h = ISE.h, R = ctx.items[0], A = R.multipleChoice || [], B = R.vocabMatch || [], C = R.shortAnswer || [];
    // Like el.replaceChildren, but flattens arrays and skips empty values (as ISE.h does).
    function fill(el) {
      el.replaceChildren.apply(el, [].slice.call(arguments, 1).flat(Infinity).filter(function (c) { return c != null && c !== false && c !== ''; }));
    }
    var score = { A: 0, B: 0, C: 0 }, done = { A: 0, B: false, C: 0 }, skipC = false;
    ctx.setTotal(A.length + B.length + C.length);
    ctx.el.classList.add('wide');

    /* ---------- the text ---------- */
    var paras = R.passage.map(function (t, i) { return h('p', { 'data-i': i }, t); });
    var seen = paras.map(function () { return false; });
    var meter = h('i'), meterText = h('span', null, 'Read 0 of ' + paras.length + ' paragraphs');
    var closeBtn = h('button', { class: 'btn r-close', onclick: function () { sheet(false); } }, 'Back to the questions');
    var text = h('aside', { class: 'card r-text' },
      h('p', { class: 'eyebrow' }, R.level || 'Reading'),
      h('h2', { class: 'r-title' }, R.title),
      h('div', { class: 'r-meter', role: 'progressbar', 'aria-label': 'Reading progress' }, h('b', null, meter), meterText),
      h('div', { class: 'r-passage' }, paras),
      R.source && h('p', { class: 'r-source' }, R.source),
      closeBtn);
    var float = h('button', { class: 'btn dark r-float', onclick: function () { sheet(true); } }, 'Reread the text');

    function sheet(open) { text.classList.toggle('sheet', open); document.body.classList.toggle('r-locked', open); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (list) {
        list.forEach(function (e) { if (e.isIntersecting) seen[+e.target.dataset.i] = true; });
        var n = seen.filter(Boolean).length;
        meter.style.width = (n / paras.length * 100) + '%';
        meterText.textContent = n === paras.length ? 'Text read ✓ · reread any time' : 'Read ' + n + ' of ' + paras.length + ' paragraphs';
      }, { threshold: 0.6 });
      paras.forEach(function (p) { io.observe(p); });
      // Show "Reread the text" only once the text has scrolled out of view.
      float.hidden = true;
      new IntersectionObserver(function (list) {
        if (!text.classList.contains('sheet')) float.hidden = list[0].isIntersecting;
      }).observe(text);
    } else meterText.textContent = '';

    // Highlight the sentence that proves the answer, and bring it into view.
    function evidence(quote) {
      paras.forEach(function (p, i) { p.replaceChildren(R.passage[i]); });
      var i = R.passage.findIndex(function (t) { return t.indexOf(quote) >= 0; });
      if (i < 0) return;
      paras[i].replaceChildren.apply(paras[i], ISE.highlight(R.passage[i], quote));
      if (getComputedStyle(float).display !== 'none') sheet(true);
      setTimeout(function () { paras[i].querySelector('mark').scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
    }
    function proof(quote) {
      return h('button', { class: 'r-proof', onclick: function () { evidence(quote); } }, 'Evidence: “' + quote + '” · show in the text');
    }

    /* ---------- Part A: multiple choice ---------- */
    var partA = h('section', { class: 'card panel r-part' });
    function buildA(practice) {
      var answered = 0, right = 0;
      var counter = h('span', { class: 'chip' }, '0/' + A.length + ' answered');
      var foot = h('div');
      fill(partA, 
        h('div', { class: 'r-head' }, h('p', { class: 'eyebrow' }, 'Part A · Multiple choice'), counter),
        practice && h('p', { class: 'r-note' }, 'Practice try: your first score stays the same.'),
        A.map(function (q, n) {
          var answer = typeof q.answer === 'number' ? q.options[q.answer] : q.answer, box = h('div');
          var btns = q.options.map(function (o, k) {
            return h('button', { class: 'opt', onclick: function () { pick(k); } }, h('span', { class: 'key' }, 'ABCD'[k]), h('span', null, o));
          });
          function pick(k) {
            if (btns[0].disabled) return;
            var ok = q.options[k] === answer;
            btns.forEach(function (b, i) { b.disabled = true; if (q.options[i] === answer) b.classList.add('is-right'); else if (i !== k) b.classList.add('is-dim'); });
            if (!ok) btns[k].classList.add('is-wrong');
            ISE.flash(btns[k], ok);
            if (!practice) { ctx.mark(ok, ok ? null : { prompt: q.prompt, answer: answer, given: q.options[k] }); if (ok) score.A++; }
            if (ok) right++;
            fill(box, ISE.explain(ok, ok ? 'Correct.' : ISE.answerIs(answer)), proof(q.evidence));
            counter.textContent = ++answered + '/' + A.length + ' answered';
            if (answered === A.length) {
              if (!practice) done.A = A.length;
              fill(foot, h('p', { class: 'r-score' }, 'Part A: ' + right + ' / ' + A.length),
                h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: function () { buildA(true); } }, 'Retry Part A')));
              update();
            }
          }
          return h('div', { class: 'r-q' }, h('h3', null, (n + 1) + '. ' + q.prompt), h('div', { class: 'opts' }, btns), box);
        }),
        foot);
    }

    /* ---------- Part B: vocabulary in context ---------- */
    var partB = h('section', { class: 'card panel r-part' });
    var meanings = ISE.shuffle(B.map(function (v) { return v.meaning; }));
    var selects = B.map(function (v) {
      return h('select', { class: 'r-select', onchange: function () { checkB.disabled = selects.some(function (s) { return !s.value; }); } },
        h('option', { value: '' }, 'Choose meaning'), meanings.map(function (m) { return h('option', { value: m }, m); }));
    });
    var feedB = B.map(function () { return h('div'); });
    var checkB = h('button', { class: 'btn primary', disabled: true, onclick: function () {
      var right = 0;
      B.forEach(function (v, i) {
        var ok = selects[i].value === v.meaning;
        selects[i].disabled = true;
        selects[i].classList.add(ok ? 'is-right' : 'is-wrong');
        if (ok) right++;
        ctx.mark(ok, ok ? null : { prompt: v.word, answer: v.meaning, given: selects[i].value });
        fill(feedB[i], ISE.explain(ok, ok ? 'Correct.' : 'It means “' + v.meaning + '”.'), proof(v.evidence));
      });
      score.B = right; done.B = true;
      ISE.flash(partB, right === B.length);
      checkB.replaceWith(h('p', { class: 'r-score' }, 'Part B: ' + right + ' / ' + B.length));
      update();
    } }, 'Check vocabulary');
    fill(partB, h('p', { class: 'eyebrow' }, 'Part B · Vocabulary in context'),
      h('p', { class: 'r-note' }, 'Match each expression to its meaning.'),
      B.map(function (v, i) { return h('div', { class: 'r-q' }, h('label', { class: 'r-word' }, (i + 1) + '. ', h('b', null, v.word), selects[i]), feedB[i]); }),
      h('div', { class: 'actions' }, checkB));

    /* ---------- Part C: short answers, self-assessed ---------- */
    var partC = h('section', { class: 'card panel r-part' },
      h('p', { class: 'eyebrow' }, 'Part C · Short answers · B2 extension'),
      h('p', { class: 'r-note' }, 'Answer in 1–2 complete sentences. Then compare with the suggested answer and check your own work.'),
      C.map(function (q, n) {
        var area = h('textarea', { class: 'r-area', rows: 3, 'aria-label': 'Your answer to question ' + (n + 1), oninput: function () {
          show.disabled = area.value.trim().split(/\s+/).length < 5;
        } });
        var box = h('div');
        var show = h('button', { class: 'btn', disabled: true, onclick: reveal }, 'Show suggested answer');
        var hint = h('p', { class: 'r-hint' }, 'Write at least 5 words to see the suggested answer.');
        function reveal() {
          show.remove(); hint.remove();
          var yes = h('button', { class: 'btn primary', onclick: function () { rate(true); } }, 'Yes, my answer matches');
          var no = h('button', { class: 'btn', onclick: function () { rate(false); } }, 'Not yet');
          function rate(ok) {
            ctx.mark(ok, ok ? null : { prompt: q.prompt, answer: q.model, given: area.value.trim() });
            if (ok) score.C++;
            done.C++;
            ISE.flash(null, ok);
            yes.parentNode.replaceWith(h('p', { class: 'r-score' }, ok ? '✓ Well done.' : 'Read the suggested answer again, then try a second version.'));
            update();
          }
          fill(box,
            h('div', { class: 'r-model' }, h('strong', null, 'Suggested answer: '), q.model),
            q.evidence && proof(q.evidence),
            h('ul', { class: 'r-checks' }, (R.selfCheck || []).map(function (c) { return h('li', null, h('label', null, h('input', { type: 'checkbox' }), ' ', c)); })),
            h('div', { class: 'actions' }, yes, no));
        }
        return h('div', { class: 'r-q' }, h('h3', null, (n + 1) + '. ' + q.prompt), area, hint, h('div', { class: 'actions' }, show), box);
      }));

    /* ---------- progress and finish ---------- */
    var nav = h('div', { class: 'r-nav' });
    var skip = h('button', { class: 'btn', onclick: function () {
      skipC = true; ctx.setTotal(A.length + B.length + done.C); finish();
    } }, 'Finish without Part C');
    var finishBtn = h('button', { class: 'btn primary', onclick: finish }, 'See my summary');
    var end = h('div', { class: 'actions r-end' });
    function update() {
      fill(nav, 
        h('span', { class: 'chip' + (done.A === A.length ? ' done' : '') }, 'A · ' + (done.A === A.length ? score.A + '/' + A.length : 'to do')),
        h('span', { class: 'chip' + (done.B ? ' done' : '') }, 'B · ' + (done.B ? score.B + '/' + B.length : 'to do')),
        C.length && h('span', { class: 'chip' + (done.C === C.length ? ' done' : '') }, 'C · ' + done.C + '/' + C.length));
      var coreDone = done.A === A.length && done.B;
      fill(end, coreDone ? (done.C === C.length ? finishBtn : skip) : h('p', { class: 'r-hint' }, 'Finish Parts A and B to see your summary.'));
      if (coreDone && done.C === C.length) setTimeout(function () { finishBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 80);
    }
    function finish() {
      sheet(false);
      ctx.finish({ note: 'Part A ' + score.A + '/' + A.length + ' · Part B ' + score.B + '/' + B.length +
        (skipC ? (done.C ? ' · Part C ' + score.C + '/' + done.C + ' (self-check, ' + (C.length - done.C) + ' skipped)' : ' · Part C skipped') : C.length ? ' · Part C ' + score.C + '/' + C.length + ' (self-check)' : '') });
    }

    buildA(false);
    update();
    ctx.show(h('div', { class: 'reading' }, text,
      h('div', { class: 'r-tasks' }, nav, partA, partB, C.length ? partC : '', end), float));
  }
});
