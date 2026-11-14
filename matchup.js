/* Match up: drag each word (content.vocab) to its meaning, in rounds of about 6.
   settings.matchup.meaning: "definition_en" (default) or "meaning_vi". */
ISE.register('matchup', {
  start: function (ctx) {
    var h = ISE.h, key = ctx.settings.meaning || 'definition_en';
    var sets = ISE.rounds(ctx.items, 6), n = 0;
    ctx.setTotal(ctx.items.length);
    (function show() {
      var set = sets[n];
      ISE.board(ctx, {
        eyebrow: 'Round ' + (n + 1) + ' of ' + sets.length + ' · Match the words',
        className: 'match',
        rows: set.map(function (v) {
          return { before: h('span', { class: 'def', lang: key === 'meaning_vi' ? 'vi' : 'en' }, v[key]), answer: v.word, review: v[key] };
        }),
        bank: set.map(function (v) { return v.word; }),
        last: n === sets.length - 1
      }, function () { if (++n < sets.length) show(); else ctx.finish(); });
    })();
  }
});
