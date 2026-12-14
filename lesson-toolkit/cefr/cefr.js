/* ISE English · CEFR explainer. Descriptions are simplified from the Council of Europe's CEFR global scale (Table 1)
   and qualitative aspects of spoken language use (Table 3). */
(function () {
  'use strict';
  var C = '../communication/';
  var LEVELS = [
    { id: 'A1', name: 'Beginner', band: 'a', sum: 'You can use English for very simple, familiar things.',
      can: ['Understand and use very common everyday expressions and basic phrases.', 'Introduce yourself and others.', 'Ask and answer simple questions about where you live, people you know and things you have.', 'Have a simple conversation if the other person speaks slowly and clearly and helps you.'], ise: ['Elementary', 'elementary/'] },
    { id: 'A2', name: 'Elementary', band: 'a', sum: 'You can handle short, simple, routine exchanges.',
      can: ['Understand common sentences about family, shopping, your local area and work.', 'Do simple, routine tasks that need a direct exchange of information.', 'Describe your background, your surroundings and what you need, in simple words.'], ise: ['Pre-intermediate', 'pre-intermediate/'] },
    { id: 'B1', name: 'Intermediate', band: 'b', sum: 'You can deal with most everyday situations and talk about familiar topics.',
      can: ['Understand the main points of clear, standard speech or writing about work, school and free time.', 'Deal with most situations when travelling in an English-speaking place.', 'Produce simple connected text on topics you know or like.', 'Describe experiences, events, dreams and hopes, and briefly give reasons for opinions and plans.'], ise: ['Intermediate', 'intermediate/'] },
    { id: 'B2', name: 'Upper-intermediate', band: 'b', sum: 'You can talk with fluent speakers without strain for either side.',
      can: ['Understand the main ideas of complex text on concrete and abstract topics, including technical discussion in your own field.', 'Interact fluently and spontaneously, so a normal conversation is comfortable for both people.', 'Write clear, detailed text on many subjects.', 'Explain a point of view, giving the advantages and disadvantages of different options.'], ise: ['Upper-intermediate', 'upper-intermediate/'] },
    { id: 'C1', name: 'Advanced', band: 'c', sum: 'You can use English flexibly for study and work.',
      can: ['Understand long, demanding texts and recognise implied meaning.', 'Express yourself fluently without much obvious searching for words.', 'Use the language flexibly for social, academic and professional purposes.', 'Write clear, well-organised, detailed text on complex subjects.'], ise: null },
    { id: 'C2', name: 'Proficient', band: 'c', sum: 'You understand almost everything and express fine differences in meaning.',
      can: ['Understand virtually everything you hear or read with ease.', 'Summarise information from different sources and present the arguments clearly.', 'Express yourself spontaneously, very fluently and precisely, even in complex situations.'], ise: null }
  ];

  var ASPECTS = ['Range', 'Accuracy', 'Fluency', 'Interaction', 'Coherence'];
  var SPOKEN = {
    A1: ['A very basic set of words and simple phrases about personal details and concrete situations.',
         'Limited control of a few simple patterns you have memorised.',
         'Very short, mostly ready-made sentences, with lots of pauses to find words, say new words and repair what you said.',
         'You can ask and answer questions about personal details, but you depend on the other person repeating and rephrasing.',
         'You join words or groups of words with very simple links such as “and” or “then”.'],
    A2: ['Basic sentence patterns with memorised phrases and short word groups, to give limited information in simple everyday situations.',
         'Some simple structures are correct, but you still make basic mistakes regularly.',
         'You can be understood in very short turns, even though pauses, false starts and rephrasing are very obvious.',
         'You can answer questions and respond to simple statements. You can show you are following, but rarely keep a conversation going yourself.',
         'You join groups of words with simple connectors like “and”, “but” and “because”.'],
    B1: ['Enough language to get by, with enough vocabulary to talk about family, hobbies, work, travel and current events, with some hesitation and “talking around” words.',
         'Reasonable accuracy with common routines and patterns for predictable situations.',
         'You keep going so people understand you, even though planning and correcting yourself are very obvious, especially in longer turns.',
         'You can start, keep going and end a simple face-to-face conversation on familiar topics, and repeat back part of what someone said to check you understood.',
         'You link a series of short, separate points into a connected, linear sequence.'],
    B2: ['Enough language to give clear descriptions and express opinions on most general topics, without much obvious searching for words, using some complex sentences.',
         'A relatively high level of grammatical control. Your mistakes do not cause misunderstanding and you can correct most of them.',
         'A fairly even speed. You may hesitate while looking for patterns and expressions, but there are few long pauses.',
         'You can start a conversation, take your turn and end when you need to (not always elegantly), and help the discussion along on familiar ground by checking understanding and inviting others in.',
         'You use a limited number of linking devices to make clear, connected speech, although a long turn may sound a little “jumpy”.'],
    C1: ['A good command of a broad range of language, so you can choose a suitable way to say things in an appropriate style on general, academic, professional or leisure topics without limiting what you want to say.',
         'A consistently high level of grammatical accuracy. Errors are rare, hard to notice and usually corrected.',
         'Fluent and spontaneous, almost effortless. Only a conceptually difficult subject slows you down.',
         'You choose a suitable phrase to get or keep the floor and connect your contribution skilfully to what other speakers say.',
         'Clear, smoothly flowing, well-structured speech, with controlled use of organisational patterns, connectors and cohesive devices.'],
    C2: ['Great flexibility in rephrasing ideas to give fine shades of meaning, add emphasis and remove ambiguity, with a good command of idioms and colloquial language.',
         'Consistent grammatical control of complex language, even while your attention is on something else, like planning or watching how others react.',
         'You speak naturally and at length, avoiding or working around any difficulty so smoothly that the listener hardly notices.',
         'You interact with ease and skill, picking up tone and non-verbal cues almost effortlessly and weaving your contribution naturally into the conversation.',
         'Coherent, cohesive speech using a variety of organisational patterns and a wide range of connectors and cohesive devices.']
  };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  var list = document.getElementById('levels');
  LEVELS.forEach(function (l) {
    var card = el('article', 'card lvl ' + l.band);
    card.id = 'level-' + l.id.toLowerCase();
    card.append(el('div', 'badge', l.id));
    var body = el('div');
    body.append(el('h3', '', l.name), el('p', 'sum', l.sum));
    var ul = el('ul'); l.can.forEach(function (t) { ul.append(el('li', '', t)); });
    body.append(ul);
    if (l.ise) {
      var p = el('p', 'ise'), a = el('a', '', 'Communication · ' + l.ise[0]); a.href = C + l.ise[1];
      p.append('Practise at this level: ', a); body.append(p);
    }
    card.append(body); list.append(card);
  });

  var chips = document.getElementById('chips'), detail = document.getElementById('detail');
  function pick(id) {
    Array.prototype.forEach.call(chips.children, function (b) { b.setAttribute('aria-selected', b.textContent === id); });
    detail.replaceChildren();
    var dl = el('dl');
    ASPECTS.forEach(function (a, i) { var d = el('div'); d.append(el('dt', '', a), el('dd', '', SPOKEN[id][i])); dl.append(d); });
    detail.append(dl);
    var ref = el('p', 'ref', 'Level ' + id + ' · ' + LEVELS.filter(function (l) { return l.id === id; })[0].name);
    detail.append(ref);
  }
  Object.keys(SPOKEN).forEach(function (id) {
    var b = el('button', '', id); b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', function () { pick(id); });
    chips.append(b);
  });
  pick('B1');
})();
