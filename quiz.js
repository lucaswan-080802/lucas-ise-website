/* Quiz: multiple choice from content.questions.
   answer can be the option text or its index (0 = first option). */
ISE.register('quiz', {
  start: function (ctx) {
    var qs = ctx.items, i = 0;
    ctx.setTotal(qs.length);
    (function show() {
      var q = qs[i];
      ISE.ask(ctx, {
        eyebrow: 'Question ' + (i + 1) + ' of ' + qs.length,
        prompt: q.prompt,
        options: ISE.shuffle(q.options),
        answer: typeof q.answer === 'number' ? q.options[q.answer] : q.answer,
        explanation: q.explanation,
        last: i === qs.length - 1
      }, function () { if (++i < qs.length) show(); else ctx.finish(); });
    })();
  }
});
