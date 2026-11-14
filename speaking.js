/* Speaking cards: content.speakingPrompts, one card at a time with an optional timer.
   settings.speaking.seconds: timer length (default 60).
   settings.speaking.record: true adds an optional "Record" button (microphone permission; recordings stay on the device
   and are never sent). If recording isn't possible, students just speak aloud. Score = cards done, not skipped. */
ISE.register('speaking', {
  start: function (ctx) {
    var h = ISE.h, list = ctx.items, i = 0, secs = ctx.settings.seconds || 60;
    var canRecord = ctx.settings.record && window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
    var rec = null;
    function stopRec() { if (rec && rec.state === 'recording') rec.stop(); }
    addEventListener('hashchange', stopRec, { once: true });
    ctx.setTotal(list.length);
    show();

    function show() {
      var p = list[i], stop = null;
      var clock = h('span', { class: 'clock' }, ISE.fmt(secs));
      var timer = h('button', { class: 'btn dark', onclick: toggle }, 'Start timer');
      var recBox = h('div', { class: 'rec' });
      var recBtn = canRecord && h('button', { class: 'btn', onclick: record }, '● Record');
      function toggle() {
        if (stop) { stop(); stop = null; timer.textContent = 'Start timer'; return; }
        clock.classList.remove('up');
        stop = ISE.countdown(clock, secs, function () { stop = null; clock.classList.add('up'); timer.textContent = 'Again'; stopRec(); });
        timer.textContent = 'Stop';
      }
      function record() {
        if (rec && rec.state === 'recording') return stopRec();
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          var chunks = [];
          rec = new MediaRecorder(stream);
          rec.ondataavailable = function (e) { chunks.push(e.data); };
          rec.onstop = function () {
            stream.getTracks().forEach(function (t) { t.stop(); });
            recBtn.textContent = '● Record again'; recBtn.classList.remove('primary');
            var url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
            recBox.replaceChildren(h('p', { class: 'rec-note' }, 'Listen to yourself:'), h('audio', { controls: true, src: url }));
          };
          rec.start();
          recBtn.textContent = '■ Stop recording'; recBtn.classList.add('primary');
          recBox.replaceChildren(h('p', { class: 'rec-note' }, 'Recording… speak now.'));
          if (!stop) toggle();
        }).catch(function () {
          recBtn.remove();
          recBox.replaceChildren(h('p', { class: 'rec-note' }, 'Recording isn’t available here. No problem: just speak aloud with the timer.'));
        });
      }
      function done(ok) {
        if (stop) stop();
        stopRec();
        ISE.flash(null, ok);
        ctx.mark(ok, ok ? null : { prompt: p, answer: '' });
        if (++i < list.length) show(); else ctx.finish();
      }
      ctx.onKey(function (e) {
        if (e.key === ' ') { e.preventDefault(); toggle(); }
        else if (e.key === 'Enter' || e.key === 'ArrowRight') done(true);
        else if (e.key.toLowerCase() === 's') done(false);
      });
      ctx.show(h('section', { class: 'speaking' },
        h('p', { class: 'eyebrow' }, 'Card ' + (i + 1) + ' of ' + list.length + ' · Talk with your partner, or record yourself'),
        h('div', { class: 'speak-card' },
          h('span', { class: 'disc' }, i + 1),
          h('p', { class: 'speak-text' }, ISE.rich(p)),
          clock),
        recBox,
        h('div', { class: 'actions' },
          timer, recBtn,
          h('button', { class: 'btn', onclick: function () { done(false); } }, 'Skip'),
          h('button', { class: 'btn primary', onclick: function () { done(true); } }, 'Done'))));
    }
  }
});
