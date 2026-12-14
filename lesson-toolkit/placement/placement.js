/* ISE English · free level check. Self-assessment against CEFR A1–B2.
   Nothing is uploaded: writing and result are kept in this browser (localStorage). */
(function () {
  'use strict';
  /* Paste the Google Form link here (the form's “Send” → link). While empty, the Send button stays hidden. */
  var FORM_URL = 'https://forms.gle/QmG3PKWZ7q4wtc6Z8';
  /* Optional: Lucas's Zalo link (e.g. https://zalo.me/0123456789). Shown next to the Zalo instruction when set. */
  var ZALO_URL = 'https://zalo.me/0963482802';

  var LV = ['', 'A1', 'A2', 'B1', 'B2'];
  var COURSE = { 1: 'elementary', 2: 'pre-intermediate', 3: 'intermediate', 4: 'upper-intermediate' };
  var COURSE_NAME = { 1: 'Elementary', 2: 'Pre-intermediate', 3: 'Intermediate', 4: 'Upper-intermediate' };

  var CRITERIA = {
    writing: [
      { id: 'task', name: 'Doing the task', d: [
        'I give one clear detail, choice or time, using short phrases.',
        'I give the practical information in a short message. I give a choice and a simple reason.',
        'The reader can act on my message. I give a clear recommendation and a reason that fits.',
        'I match my tone to the reader. I support my idea with a concrete example and mention an alternative or a problem.'] },
      { id: 'range', name: 'Range (words and sentences)', d: [
        'I use basic words and phrases I know well.',
        'I use everyday vocabulary and basic sentence patterns.',
        'I have enough words and structures for familiar situations and for giving reasons.',
        'I can compare and explain with some variety, including some longer, more complex sentences.'] },
      { id: 'acc', name: 'Accuracy', d: [
        'I control only a few simple patterns, but the reader can find one detail.',
        'Some simple forms are correct. I repeat some mistakes, so the reader may need to read twice.',
        'My common patterns are mostly correct and my meaning stays clear.',
        'My control is good, including some complex forms. Slips rarely make the reader stop.'] },
      { id: 'coh', name: 'Linking ideas', d: [
        'I write separate phrases, or one basic link.',
        'I join simple ideas with words like and, but, because.',
        'My points follow each other in a clear order.',
        'My details are organised, and my reasons and contrasts are linked clearly.'] }
    ],
    speaking: [
      { id: 'range', name: 'Range (words and sentences)', d: [
        'I use familiar words and set phrases.',
        'I use basic patterns for everyday, predictable needs.',
        'I can describe and explain familiar topics, sometimes by explaining a word I do not know.',
        'I have enough variety, with some complex sentences, to compare things and give reasons.'] },
      { id: 'acc', name: 'Accuracy', d: [
        'I control only a few simple patterns.',
        'Some simple forms are correct, but I often make basic mistakes.',
        'My common patterns are mostly correct.',
        'My grammar is good. Mistakes rarely stop the listener understanding me.'] },
      { id: 'flu', name: 'Fluency', d: [
        'My answers are very short, with long pauses.',
        'My answers are short and understandable, with hesitation.',
        'I keep going so people understand me, even if I stop to plan or correct myself.',
        'I speak at a fairly even speed with few long pauses.'] },
      { id: 'int', name: 'Interaction (asking, answering, deciding)', d: [
        'I answer personal questions, but I need a lot of help or repetition.',
        'I answer simple questions and react to simple statements.',
        'I keep a familiar conversation going and can check I understood.',
        'I ask questions myself, respond to a different opinion and help us reach a decision.'] },
      { id: 'coh', name: 'Linking ideas', d: [
        'I give separate points, or link them very simply.',
        'I join short ideas with and, but, because.',
        'I link my points into a clear sequence.',
        'I develop an account or an argument with connected points.'] }
    ]
  };

  var SPEAK = [
    { t: 'Part 1 · About you', time: '2 min', html:
      '<p class="q">What do you like doing after class or work?</p><p>How often do you do it? Who do you usually do it with?</p><p class="hint">Stuck? Try: “What do you like doing in your free time?” then “Do you do it alone or with friends?”</p>' },
    { t: 'Part 2 · A time you learned something new', time: '3 min', html:
      '<p class="q">Tell me about a time you learned something new.</p><div class="cues"><span>What was it?</span><span>What was difficult?</span><span>What helped you?</span></div><p class="hint">Think for 20 seconds, then speak for up to 90 seconds. Then answer: “What would you do differently next time?”</p><p class="hint">Stuck? Answer “What did you learn?” and “Who helped you?”</p>' },
    { t: 'Part 3 · Plan an activity', time: '3 min', html:
      '<p class="q">Plan a free activity for new English students. Choose one option.</p><div class="options"><div><strong>At ISE:</strong> the class meets on Saturday at 10 a.m. A teacher can give feedback during the game.</div><div><strong>Online:</strong> students can leave voice messages any time on Saturday. A teacher replies on Sunday.</div></div><ul><li>First, say two questions you would ask about the options.</li><li>Then choose one option and give a reason.</li><li>Say one good thing about the other option, as if you are agreeing with a friend.</li></ul><p class="hint">Stuck? Answer “Do you want to meet at ISE or online?” and “Why?”</p>' },
    { t: 'Part 4 · Your opinion', time: '2 min', html:
      '<p class="q">Do you like practising English alone or with other people? Why? Can you give an example?</p><p class="hint">Want a harder question? “Some students need flexible times. Others want feedback straight away. What would you recommend if the school could offer only one option? When would you change your recommendation?”</p>' }
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'ise-level-check-v1';
  var state = load();
  var cur = 0;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function words(s) { var m = (s || '').trim().match(/\S+/g); return m ? m.length : 0; }

  /* ---- steps ---- */
  var STAT = ['Start', 'Writing 1 of 2', 'Writing 2 of 2', 'Speaking', 'Self-check', 'Result'];
  function go(n) {
    cur = n;
    $$('.step').forEach(function (s) { s.hidden = +s.dataset.step !== n; });
    $('#step-stat').textContent = STAT[n];
    $('#bar').style.width = (n / 5 * 100) + '%';
    if (n === 4) { $('#peek-w1').textContent = $('#w1').value || '(nothing written)'; $('#peek-w2').textContent = $('#w2').value || '(nothing written)'; }
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]');
    if (b) go(+b.dataset.go);
  });

  /* ---- writing: word count, draft saving, timers ---- */
  ['w1', 'w2'].forEach(function (id) {
    var ta = $('#' + id);
    ta.value = state[id] || '';
    var upd = function () { $('#' + id + '-count').textContent = words(ta.value); };
    upd();
    ta.addEventListener('input', function () { state[id] = ta.value; save(); upd(); });
  });
  $$('.timer').forEach(function (box) {
    var clock = $('.clock', box), btn = $('[data-start]', box), t = null, left = 600;
    function show() { clock.textContent = Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2); }
    btn.addEventListener('click', function () {
      if (t) { clearInterval(t); t = null; left = 600; show(); box.classList.remove('done'); btn.textContent = 'Start 10-minute timer'; return; }
      btn.textContent = 'Reset timer';
      t = setInterval(function () {
        left--; show();
        if (left <= 0) { clearInterval(t); t = null; box.classList.add('done'); btn.textContent = 'Time is up · reset'; clock.textContent = '0:00'; }
      }, 1000);
    });
  });

  /* ---- speaking prompts and optional recording ---- */
  var speaking = $('#speaking');
  SPEAK.forEach(function (p, i) {
    var d = document.createElement('div');
    d.className = 'part';
    d.innerHTML = '<h3>' + p.t + '<small>' + p.time + '</small></h3>' + p.html +
      '<div class="rec"><button class="btn" type="button">● Record</button><span class="note"></span></div>';
    speaking.appendChild(d);
    setupRecorder(d, i);
  });
  function setupRecorder(part, i) {
    var btn = $('button', part), note = $('.note', part), rec = $('.rec', part);
    if (!navigator.mediaDevices || !window.MediaRecorder) { btn.hidden = true; note.textContent = 'Recording is not available in this browser. Speak out loud, or record on your phone.'; return; }
    var mr = null, chunks = [], audio = null;
    btn.addEventListener('click', function () {
      if (mr && mr.state === 'recording') { mr.stop(); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        chunks = []; mr = new MediaRecorder(stream);
        mr.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
        mr.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          if (audio) { URL.revokeObjectURL(audio.src); audio.remove(); }
          audio = document.createElement('audio'); audio.controls = true;
          audio.src = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
          rec.insertBefore(audio, note);
          btn.classList.remove('live'); btn.textContent = '● Record again'; note.textContent = 'Listen to yourself. Stays on this device.';
        };
        mr.start(); btn.classList.add('live'); btn.textContent = '■ Stop'; note.textContent = '';
      }).catch(function () { note.textContent = 'The microphone is blocked. You can still speak out loud without recording.'; });
    });
  }

  /* ---- self-check form ---- */
  function build(group, list, skill) {
    var root = $('#grp-' + group);
    list.forEach(function (c) {
      var f = document.createElement('div'); f.className = 'crit';
      var name = skill + '-' + c.id;
      var h = '<h3>' + c.name + '</h3>';
      c.d.forEach(function (txt, i) {
        h += '<label class="choice"><input type="radio" name="' + name + '" value="' + (i + 1) + '"><span><b>' + LV[i + 1] + '</b> ' + txt + '</span></label>';
      });
      h += '<label class="choice ie"><input type="radio" name="' + name + '" value="0"><span>Not enough evidence (I wrote or said too little to judge)</span></label>';
      f.innerHTML = h; root.appendChild(f);
    });
  }
  build('writing', CRITERIA.writing, 'writing');
  build('speaking', CRITERIA.speaking, 'speaking');
  var form = $('#check');
  function readAnswers() {
    var out = { writing: [], speaking: [], missing: 0, ie: 0 };
    ['writing', 'speaking'].forEach(function (sk) {
      CRITERIA[sk].forEach(function (c) {
        var r = $('input[name="' + sk + '-' + c.id + '"]:checked', form);
        if (!r) { out.missing++; return; }
        var v = +r.value;
        if (v === 0) out.ie++;
        out[sk].push(v);
      });
    });
    return out;
  }
  form.addEventListener('change', function () { state.answers = {}; $$('input:checked', form).forEach(function (i) { state.answers[i.name] = i.value; }); save(); });
  if (state.answers) Object.keys(state.answers).forEach(function (n) {
    var i = $('input[name="' + n + '"][value="' + state.answers[n] + '"]', form); if (i) i.checked = true;
  });

  /* Highest level met on at least `need` criteria, with every other criterion within one level (guide rule). */
  function skillLevel(vals, need) {
    for (var L = 4; L >= 1; L--) {
      var hit = vals.filter(function (v) { return v >= L; }).length;
      if (hit >= need && vals.every(function (v) { return v >= L - 1; })) return L;
    }
    return 0;
  }
  var label = function (n) { return n ? LV[n] : 'Below A1'; };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = readAnswers(), warn = $('#check-warn');
    if (a.missing) { warn.hidden = false; warn.textContent = 'Please answer every line (' + a.missing + ' left). Choose “Not enough evidence” if you cannot judge.'; return; }
    if (a.ie) { warn.hidden = false; warn.textContent = 'You chose “Not enough evidence” ' + a.ie + (a.ie === 1 ? ' time' : ' times') + '. Go back and write or say a little more (a full answer to every part), then check again. You can still see an estimate below.'; }
    else warn.hidden = true;
    /* “Not enough evidence” counts as the lowest level, for this estimate only */
    var w = skillLevel(a.writing.map(function (v) { return v || 1; }), 3);
    var s = skillLevel(a.speaking.map(function (v) { return v || 1; }), 4);
    show(w, s, a);
  });

  function show(w, s, a) {
    $('#res-w').textContent = label(w); $('#res-s').textContent = label(s);
    var low = Math.min(w, s), hi = Math.max(w, s);
    var t = low === hi ? 'Your writing and speaking are at the same level.' :
      'Your ' + (w > s ? 'writing' : 'speaking') + ' is stronger than your ' + (w > s ? 'speaking' : 'writing') + '. That is very common. Practise the weaker skill a little more.';
    $('#res-text').textContent = t;
    var next = $('#res-next'); next.textContent = '';
    var p1 = document.createElement('p'), p2 = document.createElement('p');
    if (low >= 1) {
      var a1 = document.createElement('a'); a1.href = '../communication/' + COURSE[low] + '/'; a1.textContent = 'Communication · ' + COURSE_NAME[low];
      p1.append('A good place to start: ', a1, '.');
      p2.textContent = low === 4 && hi === 4 ? 'If you were comfortable with every B2 line, you may be above B2. Ask Lucas for a longer check to see if C1 is possible.' : 'Take a lesson that feels a little difficult but possible. You can try a level up or down if it feels wrong.';
    } else {
      p1.textContent = 'Your result is below A1 on this check. Start with Communication · Elementary and take it slowly.';
      var a0 = document.createElement('a'); a0.href = '../communication/elementary/'; a0.textContent = 'Open Elementary'; p2.append(a0);
    }
    next.append(p1, p2);
    state.result = { w: label(w), s: label(s), low: low ? COURSE_NAME[low] : 'Elementary', ie: a.ie };
    $('#zalo').hidden = false;
    if (ZALO_URL && !$('#zalo-link a')) { var z = document.createElement('a'); z.href = ZALO_URL; z.target = '_blank'; z.rel = 'noopener'; z.textContent = 'Open Zalo'; $('#zalo-link').append(' · ', z); }
    save(); go(5);
  }

  function resultText() {
    var r = state.result; if (!r) return '';
    return 'ISE free level check\nWriting: ' + r.w + '\nSpeaking: ' + r.s + '\nSuggested start: Communication · ' + r.low +
      '\n\nWriting 1:\n' + (state.w1 || '') + '\n\nWriting 2:\n' + (state.w2 || '');
  }
  function copy(then) {
    var txt = resultText(); if (!txt) return;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(then, then); else then();
  }
  $('#copy').addEventListener('click', function () { copy(function () { $('#copied').hidden = false; }); });
  if (FORM_URL) {
    var send = $('#send'); send.hidden = false;
    send.addEventListener('click', function () {
      window.open(FORM_URL, '_blank', 'noopener');
      copy(function () { $('#sendnote').hidden = false; });
    });
  }
  $('#reset').addEventListener('click', function () {
    if (!confirm('Delete your writing and answers and start again?')) return;
    state = {}; save(); location.reload();
  });
})();
