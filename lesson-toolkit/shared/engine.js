/* ISE Lesson Toolkit · shared engine
   One page per lesson. It loads ./content.json, shows the activity menu, and
   loads one activity module per hash route (#quiz, #flashcards …).
   Activities call ISE.register(id, { start(ctx) }) and talk to the engine
   only through ctx (score, progress, finish) and the helpers on ISE. */
(function () {
  'use strict';

  var BASE = document.currentScript.src.replace(/[^/]*$/, ''); // …/shared/
  var FEEDBACK = 'https://forms.gle/emBwrXCsozvFK2Zi7'; // class feedback form, shown at the end of every lesson
  document.head.appendChild(Object.assign(document.createElement('script'), { src: BASE + 'search.js' })); // search bar

  // Every activity the toolkit knows. `uses` is the content.json key it reads.
  var CATALOGUE = [
    { id: 'quiz',       title: 'Quiz',            uses: 'questions',  unit: 'questions', blurb: 'Pick the right answer' },
    { id: 'flashcards', title: 'Flash cards',     uses: 'vocab',      unit: 'cards',     blurb: 'Flip, say it, remember it' },
    { id: 'truefalse',  title: 'True or false',   uses: 'statements', unit: 'sentences', blurb: 'Decide fast' },
    { id: 'typeanswer', title: 'Type the answer', uses: 'vocab',      unit: 'words',     blurb: 'Read the meaning, spell the word' },
    { id: 'matchup',    title: 'Match up',        uses: 'vocab',      unit: 'words',     blurb: 'Match each word to its meaning' },
    { id: 'unjumble',   title: 'Unjumble',        uses: 'sentences',  unit: 'sentences', blurb: 'Put the words in order' },
    { id: 'complete',   title: 'Complete the sentence', uses: 'sentences', unit: 'sentences', blurb: 'Drop the missing words in' },
    { id: 'rank',       title: 'Rank order',      uses: 'ranking',    unit: 'lists',     blurb: 'Put the steps in order' },
    { id: 'speaking',   title: 'Speaking cards',  uses: 'speakingPrompts', unit: 'cards', blurb: 'Take a card and talk' },
    { id: 'wheel',      title: 'Spin the wheel',  uses: 'vocab',      unit: 'words',     blurb: 'Spin, then use the word' },
    { id: 'openbox',    title: 'Open the box',    uses: 'questions',  unit: 'boxes',     blurb: 'Open a box, answer the question' },
    { id: 'wordsearch', title: 'Wordsearch',      uses: 'vocab',      unit: 'words',     blurb: 'Find the hidden words' },
    { id: 'hangman',    title: 'Hangman',         uses: 'vocab',      unit: 'words',     blurb: 'Guess the word letter by letter' },
    { id: 'gameshow',   title: 'Gameshow quiz',   uses: 'questions',  unit: 'questions', blurb: 'Beat the clock, use your lifelines' },
    { id: 'magnets',    title: 'Word magnets',    uses: 'sentences',  unit: 'sentences', blurb: 'Build the sentence, leave the extra words', file: 'unjumble' },
    { id: 'sorting',    title: 'Speed sorting',   uses: 'sorting',    unit: 'sets',      blurb: 'Sort each card into its group, fast' },
    { id: 'maze',       title: 'Maze chase',      uses: 'questions',  unit: 'questions', blurb: 'Run to the right answer, dodge the chasers' },
    { id: 'airplane',   title: 'Airplane',        uses: 'questions',  unit: 'questions', blurb: 'Fly into the right answer' },
    { id: 'whack',      title: 'Whack-a-mole',    uses: 'vocab',      unit: 'words',     blurb: 'Hit the word that matches' },
    { id: 'fruit',      title: 'Flying fruit',    uses: 'questions',  unit: 'questions', blurb: 'Tap the right answer as it flies past' },
    { id: 'balloon',    title: 'Balloon pop',     uses: 'sorting',    unit: 'sets',      blurb: 'Pop only the balloons that belong' },
    { id: 'reading',    title: 'Reading comprehension', uses: 'reading', unit: 'text', blurb: 'Read, answer, check the evidence' },
    { id: 'listentype', title: 'Listen and type', uses: 'listening', unit: 'questions', blurb: 'Hear it, type it: numbers, names and sounds' }
  ];

  var app = document.getElementById('app');
  var modules = {}, loading = {}, hooks = [];
  var data = null, run = null, tick = null;

  /* ---------- small helpers (shared with activities) ---------- */

  // h('button', { class: 'btn', onclick: fn }, 'Text', childNode, [more])
  function h(tag, props) {
    var el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    [].slice.call(arguments, 2).flat(Infinity).forEach(function (c) {
      if (c != null && c !== false) el.append(c.nodeType ? c : String(c));
    });
    return el;
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Compare typed answers: case, extra spaces, curly quotes and end punctuation don't matter.
  function norm(s) {
    return String(s).normalize('NFC').toLowerCase().replace(/[’‘]/g, "'")
      .replace(/[.,!?;:"“”]/g, '').replace(/\s+/g, ' ').trim();
  }

  // Text with "___" for a blank and *word* for a yellow highlight.
  function rich(text) {
    var out = [];
    String(text).split(/(_{3,}|\*[^*]+\*)/).forEach(function (part) {
      if (/^_{3,}$/.test(part)) out.push(h('span', { class: 'gap', 'aria-label': 'blank' }));
      else if (/^\*.+\*$/.test(part)) out.push(h('mark', { class: 'hl' }, part.slice(1, -1)));
      else if (part) out.push(part);
    });
    return out;
  }

  // Highlight `word` inside `text` (first match, any case).
  function highlight(text, word) {
    var i = String(text).toLowerCase().indexOf(String(word).toLowerCase());
    if (!word || i < 0) return [text];
    return [text.slice(0, i), h('mark', { class: 'hl' }, text.slice(i, i + word.length)), text.slice(i + word.length)];
  }

  function fmt(sec) { return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }

  /* ---------- feedback: sound, vibration, motion ---------- */

  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) {}
    return null;
  }
  function muted() { return store('ise-muted') === '1'; }

  var actx;
  function beep(ok) {
    if (muted()) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = actx.currentTime;
      (ok ? [660, 880] : [240, 190]).forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain(), s = t + i * 0.09;
        o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.16, s + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.16);
        o.connect(g); g.connect(actx.destination); o.start(s); o.stop(s + 0.18);
      });
    } catch (e) {}
  }

  function flash(el, ok) {
    if (el) {
      el.classList.remove('fx-right', 'fx-wrong');
      void el.offsetWidth; // restart the animation
      el.classList.add(ok ? 'fx-right' : 'fx-wrong');
    }
    beep(ok);
    if (!ok && navigator.vibrate) { try { navigator.vibrate([30, 50, 30]); } catch (e) {} }
  }

  // Green/red panel under a question: "✓ Correct. …" or "✗ The answer is …".
  function explain(ok, lead, text) {
    return h('div', { class: 'explain ' + (ok ? 'ok' : 'no'), role: 'status' },
      h('span', { class: 'badge', 'aria-hidden': 'true' }, ok ? '✓' : '✗'),
      h('p', null, h('strong', null, lead), text ? ' ' : '', text ? rich(text) : ''));
  }

  function answerIs(a) { return 'The answer is “' + a + '”' + (/[.?!]$/.test(a) ? '' : '.'); }

  // One multiple-choice step (used by Quiz and True or false).
  // q = { eyebrow, prompt, options: [text], answer: text, explanation?, last?, className?, marks?: [label], keys?: [[key]] }
  function ask(ctx, q, onNext) {
    var locked = false, box = h('div');
    var next = h('button', { class: 'btn primary', hidden: true, onclick: onNext }, q.nextLabel || (q.last ? 'See results' : 'Next'));
    var buttons = q.options.map(function (o, k) {
      return h('button', { class: 'opt', onclick: function () { pick(k); } },
        h('span', { class: 'key', 'aria-hidden': 'true' }, (q.marks || 'ABCDEF')[k]), h('span', null, o));
    });
    function pick(k) {
      if (locked) return;
      locked = true;
      var ok = k >= 0 && q.options[k] === q.answer; // k = -1: time ran out
      buttons.forEach(function (b, i) {
        b.disabled = true;
        if (q.options[i] === q.answer) b.classList.add('is-right');
        else if (i !== k) b.classList.add('is-dim');
      });
      if (!ok && k >= 0) buttons[k].classList.add('is-wrong');
      flash(buttons[k] || null, ok);
      ctx.mark(ok, ok ? null : { prompt: q.prompt.replace(/_{3,}/, '*' + q.answer + '*'), answer: q.answer, given: k >= 0 ? q.options[k] : '(time ran out)' });
      box.replaceChildren(explain(ok, ok ? 'Correct.' : (k < 0 ? 'Time is up. ' : '') + answerIs(q.answer), q.explanation));
      if (q.onAnswer) q.onAnswer(ok);
      next.hidden = false;
      next.focus({ preventScroll: true });
      setTimeout(function () { next.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60);
    }
    ctx.onKey(function (e) {
      var k = e.key.toLowerCase();
      if (locked) { if (k === 'enter' || k === ' ' || k === 'arrowright') { e.preventDefault(); onNext(); } return; }
      var keys = q.keys || q.options.map(function (_, i) { return [String(i + 1), 'abcdef'[i]]; });
      keys.forEach(function (list, i) { if (list.indexOf(k) >= 0) { e.preventDefault(); pick(i); } });
    });
    ctx.show(h('section', { class: 'card panel' },
      h('p', { class: 'eyebrow' }, q.eyebrow),
      h('h2', { class: 'prompt' }, rich(q.prompt)),
      h('div', { class: 'opts ' + (q.className || '') }, buttons),
      box, h('div', { class: 'actions' }, next)));
    return { buttons: buttons, pick: pick, locked: function () { return locked; } };
  }

  var canSpeak ='speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  function speak(text) {
    if (!canSpeak) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  /* ---------- boot, routing, menu ---------- */

  function fail(msg) {
    app.replaceChildren(h('main', { class: 'wrap' },
      h('div', { class: 'card panel' }, h('p', { class: 'eyebrow' }, 'Something went wrong'), h('p', null, msg))));
  }

  // An activity reads its own content key, unless settings.<id>.uses points it at another one
  // (e.g. Open the box using "boxQuestions" so it does not repeat the Quiz questions).
  function usesOf(a) { return ((data.settings || {})[a.id] || {}).uses || a.uses; }
  // "8 questions", but "1 set" / "1 box"
  function countLabel(a) {
    var n = data[usesOf(a)].length;
    return n + ' ' + (n === 1 ? a.unit.replace(/xes$/, 'x').replace(/s$/, '') : a.unit);
  }

  function available() {
    var order = data.activities || CATALOGUE.map(function (a) { return a.id; });
    return order.map(function (id) { return CATALOGUE.find(function (a) { return a.id === id; }); })
      .filter(function (a) { return a && Array.isArray(data[usesOf(a)]) && data[usesOf(a)].length; });
  }

  function route() {
    var id = decodeURIComponent(location.hash.slice(1));
    var meta = available().find(function (a) { return a.id === id; });
    if (meta) play(meta); else menu();
  }

  function menu() {
    stopClock(); run = null;
    var L = data.lesson || {};
    app.replaceChildren(h('main', { class: 'wrap menu' },
      h('a', { class: 'all-lessons', href: '../' }, '‹ All lessons'),
      h('header', { class: 'hero' },
        h('img', { class: 'logo', src: BASE + 'assets/logo.png', alt: 'ISE English' }),
        h('img', { class: 'sticker', src: BASE + 'assets/go-khang.png', alt: '' }),
        h('span', { class: 'tag' }, L.number ? 'Lesson ' + L.number : 'Practice'),
        h('h1', { class: 'title' }, rich(L.title || 'Lesson activities')),
        L.subtitle && h('p', { class: 'lead' }, L.subtitle)),
      data.slides && h('a', { class: 'slides-link', href: data.slides },
        h('span', { class: 'act-text' }, h('strong', null, data.slidesTitle || 'Lesson slides'),
          h('small', null, data.slidesNote || 'The slides from class · swipe or use the arrows')),
        h('span', { class: 'go', 'aria-hidden': 'true' }, '›')),
      // optional extra pages in the lesson folder: "links": [{ "href", "title", "note" }]
      (data.links || []).map(function (l) {
        return h('a', { class: 'slides-link', href: l.href },
          h('span', { class: 'act-text' }, h('strong', null, l.title), l.note && h('small', null, l.note)),
          h('span', { class: 'go', 'aria-hidden': 'true' }, '›'));
      }),
      data.practiceTitle && h('p', { class: 'eyebrow menu-head' }, data.practiceTitle),
      h('ol', { class: 'act-list' }, available().map(function (a, i) {
        return h('li', null, h('a', { class: 'act card', href: '#' + a.id },
          h('span', { class: 'disc' }, i + 1),
          h('span', { class: 'act-text' }, h('strong', null, a.title),
            h('small', null, countLabel(a) + ' · ' + a.blurb)),
          h('span', { class: 'go', 'aria-hidden': 'true' }, '›')));
      })),
      // end of every lesson: the class feedback form (hide it with "feedback": false in content.json)
      data.feedback !== false && h('a', { class: 'feedback-card', href: FEEDBACK, target: '_blank', rel: 'noopener' },
        h('span', { class: 'act-text' },
          h('span', { class: 'eyebrow' }, 'Final step'),
          h('strong', null, 'Give feedback on this class'),
          h('small', null, 'A short Google Form. Be honest! · Không bắt buộc, nhưng giúp lớp học tốt hơn.')),
        h('img', { class: 'feedback-qr', src: BASE + 'assets/feedback-qr.svg', width: 37, height: 37, alt: 'QR code for the feedback form' }),
        h('span', { class: 'go', 'aria-hidden': 'true' }, '↗')),
      h('footer', { class: 'foot' },
        h('span', null, ['ISE English', L.teacher].filter(Boolean).join(' · ')),
        h('button', { class: 'chip', onclick: function (e) {
          store('ise-muted', muted() ? '0' : '1');
          e.currentTarget.textContent = muted() ? 'Sound off' : 'Sound on';
        } }, muted() ? 'Sound off' : 'Sound on'))));
    scrollTo(0, 0);
  }

  function load(id) {
    if (!loading[id]) loading[id] = new Promise(function (ok, no) {
      var s = h('script', { src: BASE + 'activities/' + id + '.js' });
      s.onload = ok; s.onerror = function () { delete loading[id]; no(); };
      document.head.append(s);
    });
    return loading[id];
  }

  /* ---------- one run of an activity ---------- */

  function play(meta) {
    load(meta.file || meta.id).then(function () {
      stopClock();
      var stage = h('main', { class: 'wrap stage' });
      var el = {
        count: h('span', { class: 'stat' }),
        time: h('span', { class: 'stat time' }, '0:00'),
        score: h('span', { class: 'stat score', 'aria-live': 'polite' }),
        bar: h('i')
      };
      app.replaceChildren(
        h('header', { class: 'bar' },
          h('div', { class: 'wrap bar-in' },
            h('a', { class: 'back', href: '#', 'aria-label': 'Back to activities' }, '‹'),
            h('strong', { class: 'bar-title' }, meta.title),
            el.count, el.time, el.score),
          h('div', { class: 'progress' }, el.bar)),
        stage);
      run = { meta: meta, el: el, stage: stage, score: 0, done: 0, total: 0, mistakes: [], t0: Date.now(), onKey: null };
      paint();
      tick = setInterval(function () { el.time.textContent = fmt(seconds()); }, 1000);
      scrollTo(0, 0);
      modules[meta.id].start(context(run));
    }, function () { fail('Could not load the "' + meta.title + '" activity file.'); });
  }

  function context(r) {
    return {
      id: r.meta.id,
      data: data,
      items: shuffle(data[usesOf(r.meta)]),
      el: r.stage,
      settings: (data.settings || {})[r.meta.id] || {},
      setTotal: function (n) { r.total = n; paint(); },
      // Record one answer. `mistake` = { prompt, answer, given } for the review list.
      mark: function (ok, mistake) {
        if (ok) r.score++; else if (mistake) r.mistakes.push(mistake);
        r.done++; paint();
      },
      onKey: function (fn) { r.onKey = fn; },
      show: function (node) { r.stage.replaceChildren(node); scrollTo(0, 0); },
      finish: function (extra) { results(r, extra); }
    };
  }

  function paint() {
    if (!run) return;
    run.el.count.textContent = run.done + ' / ' + run.total;
    run.el.score.textContent = '★ ' + run.score;
    run.el.bar.style.width = (run.total ? run.done / run.total * 100 : 0) + '%';
  }

  function seconds() { return Math.round((Date.now() - run.t0) / 1000); }
  function stopClock() { clearInterval(tick); clearInterval(cd); }

  // Countdown shown in `el` (m:ss). Returns a stop function. Cleared on leaving the activity.
  var cd = null;
  function countdown(el, secs, onEnd) {
    clearInterval(cd);
    var left = secs;
    el.textContent = fmt(left);
    cd = setInterval(function () {
      el.textContent = fmt(--left);
      if (left <= 0) { clearInterval(cd); beep(false); if (onEnd) onEnd(); }
    }, 1000);
    return function () { clearInterval(cd); };
  }

  /* ---------- drag and drop (touch + mouse), with tap-to-place ---------- */

  // Inside `root`, tiles are [data-tile] and places are [data-drop].
  // Dragging a tile onto a place calls onDrop(tile, place).
  // Tapping: onTap(tile) if given; otherwise tap a tile to pick it up, then tap a place.
  function dnd(root, opts) {
    var drag = null, picked = null, skipClick = false;
    function pick(t) {
      if (picked) picked.classList.remove('picked');
      picked = t;
      if (t) t.classList.add('picked');
    }
    root.addEventListener('pointerdown', function (e) {
      var tile = e.target.closest('[data-tile]');
      if (!tile || e.button > 0 || root.classList.contains('locked')) return;
      drag = { tile: tile, id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    root.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.ghost) {
        if (dx * dx + dy * dy < 64) return;
        var r = drag.tile.getBoundingClientRect();
        try { drag.tile.setPointerCapture(e.pointerId); } catch (err) {}
        drag.ghost = drag.tile.cloneNode(true);
        drag.ghost.classList.add('ghost');
        drag.ghost.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
        document.body.append(drag.ghost);
        drag.tile.classList.add('dragging');
        pick(null);
      }
      e.preventDefault();
      drag.ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      var t = document.elementFromPoint(e.clientX, e.clientY);
      t = t && t.closest('[data-drop]');
      if (t && (!root.contains(t) || t === drag.tile)) t = null;
      if (t !== drag.over) {
        if (drag.over) drag.over.classList.remove('over');
        if (t) t.classList.add('over');
        drag.over = t;
      }
      if (e.clientY < 70) scrollBy(0, -14); else if (e.clientY > innerHeight - 70) scrollBy(0, 14);
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      if (!d.ghost) return;
      d.ghost.remove();
      d.tile.classList.remove('dragging');
      if (d.over) d.over.classList.remove('over');
      skipClick = true;
      setTimeout(function () { skipClick = false; }, 0);
      if (d.over && e.type === 'pointerup') opts.onDrop(d.tile, d.over);
    }
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('click', function (e) {
      if (skipClick || root.classList.contains('locked')) return;
      var tile = e.target.closest('[data-tile]'), place = e.target.closest('[data-drop]');
      if (picked && place && place !== picked && !(tile && tile !== place && place.contains(picked))) {
        var p = picked;
        pick(null);
        return opts.onDrop(p, place);
      }
      if (!tile) return;
      if (opts.onTap) opts.onTap(tile); else pick(picked === tile ? null : tile);
    });
  }

  function tile(text) { return h('button', { class: 'tile', type: 'button', 'data-tile': '' }, text); }

  // Move tile next to another tile (before it, or after it when moving forward in the same list).
  function insertAt(t, target) {
    var same = t.parentElement === target.parentElement;
    if (same && (t.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) target.after(t);
    else target.before(t);
  }

  // Gaps to fill from a word bank (Match up, Complete the sentence).
  // o = { eyebrow, title?, className?, rows: [{ before?, after?, answer, review }], bank: [word], last }
  function board(ctx, o, onNext) {
    var slots = [], checked = false;
    var bank = h('div', { class: 'bank', 'data-drop': '' }, shuffle(o.bank).map(tile));
    var check = h('button', { class: 'btn primary', disabled: true, onclick: submit }, 'Check');
    var result = h('div');
    var rows = h('ol', { class: 'rows ' + (o.className || '') }, o.rows.map(function (r) {
      var slot = h('span', { class: 'slot', 'data-drop': '' });
      slots.push(slot);
      return h('li', null, r.before || '', slot, r.after || '');
    }));
    var root = h('section', { class: 'card panel board' },
      h('p', { class: 'eyebrow' }, o.eyebrow),
      o.title && h('h2', { class: 'prompt' }, o.title),
      rows,
      h('p', { class: 'bank-label' }, 'Drag a word to a gap, or tap a word and then a gap.'),
      bank, result, h('div', { class: 'actions' }, check));
    dnd(root, { onDrop: function (t, place) {
      var from = t.parentElement;
      if (place.classList.contains('slot')) {
        var old = place.querySelector('[data-tile]');
        if (old && old !== t) (from.classList.contains('slot') ? from : bank).append(old);
        place.append(t);
      } else bank.append(t);
      check.disabled = slots.some(function (s) { return !s.firstChild; });
    } });
    function submit() {
      if (checked) return onNext();
      checked = true;
      root.classList.add('locked');
      var right = 0;
      slots.forEach(function (s, i) {
        var r = o.rows[i], given = s.textContent, ok = norm(given) === norm(r.answer);
        s.classList.add(ok ? 'is-right' : 'is-wrong');
        if (ok) right++; else s.after(h('span', { class: 'fix' }, r.answer));
        ctx.mark(ok, ok ? null : { prompt: r.review, answer: r.answer, given: given });
      });
      bank.hidden = true;
      root.querySelector('.bank-label').hidden = true;
      flash(rows, right === slots.length);
      result.replaceChildren(explain(right === slots.length, right + ' of ' + slots.length + ' correct.'));
      check.textContent = o.last ? 'See results' : 'Next';
    }
    ctx.onKey(function (e) { if (checked && (e.key === 'Enter' || e.key === 'ArrowRight')) onNext(); });
    ctx.show(root);
  }

  /* ---------- small game kit (arcade activities) ---------- */

  // Animation loop: fn(dt in seconds) runs every frame until it returns false,
  // the results screen opens, or the student leaves the activity.
  function loop(fn) {
    var r = run, last = performance.now();
    function frame(t) {
      if (run !== r || r.over) return;
      var dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (fn(dt) !== false) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Hearts: lives(3) → { el, left(), lose() → hearts left }
  function lives(n) {
    var el = h('span', { class: 'lives' });
    function draw() { el.textContent = new Array(n + 1).join('♥'); el.setAttribute('aria-label', n + ' lives left'); }
    draw();
    return {
      el: el,
      left: function () { return n; },
      lose: function () { n = Math.max(0, n - 1); draw(); flash(el, false); return n; }
    };
  }

  // Game layout: eyebrow, prompt bar, a small info row (hud) and the play area.
  function arena(ctx, o) {
    var prompt = h('div', { class: 'game-prompt', 'aria-live': 'polite' });
    var hud = h('div', { class: 'hud' }, o.hud || []);
    var field = h('div', { class: 'arena ' + (o.className || '') });
    ctx.show(h('section', { class: 'game' }, h('p', { class: 'eyebrow' }, o.eyebrow), prompt, hud, field, o.below || ''));
    return { prompt: prompt, hud: hud, field: field };
  }

  // Split a list into rounds of about `size` (no tiny last round).
  function rounds(list, size) {
    var n = Math.max(1, Math.round(list.length / size)), out = [];
    for (var i = 0; i < n; i++) out.push(list.slice(Math.floor(i * list.length / n), Math.floor((i + 1) * list.length / n)));
    return out;
  }

  /* ---------- results ---------- */

  function results(r, extra) {
    if (r !== run || r.over) return; // the student already left, or results are already shown
    r.over = true;
    stopClock(); r.onKey = null;
    var pct = r.total ? Math.round(r.score / r.total * 100) : 0;
    var result = {
      lesson: (data.lesson || {}).number || '', activity: r.meta.id,
      score: r.score, total: r.total, percent: pct, seconds: seconds(),
      mistakes: r.mistakes, finishedAt: new Date().toISOString()
    };
    // LATER: student name + sending to a Google Sheet plug in here, via ISE.onResults(fn)
    // and the empty [data-slot="submit"] box below. Nothing is collected or sent today.
    hooks.forEach(function (fn) { try { fn(result); } catch (e) {} });

    var mood = pct >= 80 ? ['crown', 'Excellent!'] : pct >= 50 ? ['you-can', 'Good work!'] : ['fighting', 'Keep going!'];
    var list = available(), next = list[list.indexOf(r.meta) + 1];
    if (pct >= 80) beep(true);

    r.stage.replaceChildren(h('section', { class: 'card panel results' },
      h('img', { class: 'res-sticker', src: BASE + 'assets/' + mood[0] + '.png', alt: '' }),
      h('span', { class: 'tag' }, r.meta.title),
      h('h2', { class: 'res-title' }, mood[1]),
      h('p', { class: 'res-score' }, h('b', null, r.score), ' / ' + r.total),
      h('p', { class: 'res-meta' }, pct + '% correct · ' + fmt(result.seconds)),
      extra && extra.note && h('p', { class: 'res-note' }, extra.note),
      h('div', { class: 'res-slot', 'data-slot': 'submit' }),
      r.mistakes.length ? [
        h('p', { class: 'eyebrow review-head' }, 'Check these again'),
        h('ul', { class: 'review' }, r.mistakes.map(function (m) {
          return h('li', null, h('span', null, rich(m.prompt)),
            m.answer && h('span', { class: 'ans' }, '✓ ' + m.answer),
            m.given != null && h('span', { class: 'you' }, '✗ ' + m.given));
        }))] : '',
      h('div', { class: 'actions' },
        h('button', { class: 'btn primary', onclick: function () { play(r.meta); } }, 'Play again'),
        next ? h('a', { class: 'btn', href: '#' + next.id }, 'Next: ' + next.title)
             : h('a', { class: 'btn', href: '#' }, 'All activities'))));
    run.el.bar.style.width = '100%';
    scrollTo(0, 0);
  }

  /* ---------- keyboard (clickers and laptops in class) ---------- */

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { location.hash = ''; return; }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (run && run.onKey) run.onKey(e);
  });

  window.ISE = {
    register: function (id, mod) { modules[id] = mod; },
    onResults: function (fn) { hooks.push(fn); },
    h: h, shuffle: shuffle, norm: norm, rich: rich, highlight: highlight,
    flash: flash, explain: explain, answerIs: answerIs, ask: ask, speak: speak, canSpeak: canSpeak, fmt: fmt,
    dnd: dnd, tile: tile, insertAt: insertAt, board: board, rounds: rounds, countdown: countdown, beep: beep,
    loop: loop, lives: lives, arena: arena
  };

  // Offline: a small service worker keeps a copy of every page and file once it has been opened.
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register(BASE + '../sw.js').catch(function () {});
  }

  fetch('content.json', { cache: 'no-cache' })
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(function (json) {
      data = json;
      var L = data.lesson || {};
      document.title = (L.number ? 'Lesson ' + L.number + ' · ' : '') + String(L.title || 'Activities').replace(/\*/g, '') + ' · ISE English';
      addEventListener('hashchange', route);
      route();
    })
    .catch(function (e) {
      fail(location.protocol === 'file:'
        ? 'This page can’t read content.json when it is opened as a file. Open it through a web address (see README, “Test on your computer”).'
        : 'Could not read content.json: ' + e.message);
    });
})();
