/* Complete the sentence: content.sentences [{ full, gapWord }], in rounds of about 5.
   settings.complete.extraWords: optional distractor words added to the bank. */
ISE.register('complete', {
  start: function (ctx) {
    var extra = ctx.settings.extraWords || [];
    var sets = ISE.rounds(ctx.items, 5), n = 0;
    ctx.setTotal(ctx.items.length);
    (function show() {
      var set = sets[n];
      ISE.board(ctx, {
        eyebrow: 'Round ' + (n + 1) + ' of ' + sets.length + ' · Complete the sentences',
        className: 'sentences',
        rows: set.map(function (s) {
          var esc = s.gapWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          var m = new RegExp('(^|[^\\w])' + esc + '(?![\\w])', 'i').exec(s.full);
          var at = m ? m.index + m[1].length : s.full.indexOf(s.gapWord);
          return {
            before: s.full.slice(0, at), after: s.full.slice(at + s.gapWord.length),
            answer: s.gapWord, review: s.full.slice(0, at) + '___' + s.full.slice(at + s.gapWord.length)
          };
        }),
        bank: set.map(function (s) { return s.gapWord; }).concat(n === 0 ? extra : []),
        last: n === sets.length - 1
      }, function () { if (++n < sets.length) show(); else ctx.finish(); });
    })();
  }
});
