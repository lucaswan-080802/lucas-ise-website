/* True or false: content.statements [{ text, isTrue, explanation? }].
   Labels and instruction can be changed in content.settings.truefalse. */
ISE.register('truefalse', {
  start: function (ctx) {
    var s = ctx.settings, list = ctx.items, i = 0;
    var yes = s.trueLabel || 'True', no = s.falseLabel || 'False';
    ctx.setTotal(list.length);
    (function show() {
      var st = list[i];
      ISE.ask(ctx, {
        eyebrow: (i + 1) + ' of ' + list.length + ' · ' + (s.instruction || 'True or false?'),
        prompt: '“' + st.text + '”',
        options: [yes, no],
        answer: st.isTrue ? yes : no,
        explanation: st.explanation,
        className: 'tf',
        marks: ['✓', '✗'],
        keys: [['1', 't', yes[0].toLowerCase(), 'arrowleft'], ['2', 'f', no[0].toLowerCase(), 'arrowright']],
        last: i === list.length - 1
      }, function () { if (++i < list.length) show(); else ctx.finish(); });
    })();
  }
});
