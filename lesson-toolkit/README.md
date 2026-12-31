# ISE Lesson Toolkit

Interactive practice activities for ISE English lessons. Plain HTML, CSS and JS: no build step and no framework.
The look comes from the Lesson 08 deck (Be Vietnam Pro, ISE yellow, Khang stickers).

This folder is the whole ISE English lesson hub (the site you upload). Students go:
**Front page → Course → Level → Class → Lesson → Activity.**

```
lesson-toolkit/                  the front page (index.html) is the site address
  catalog.json                   the list of courses, levels, classes and lessons: the menus are drawn from it
  communication/
    elementary/  pre-intermediate/  intermediate/  upper-intermediate/
      kb/  vocabulary-workshop/  grammar-workshop/ (not Elementary)  pronunciation/ (Elementary only)
  ielts/
    basic/ (band 3.0–4.0)  build/ (4.0–5.0)  boost/ (5.0–6.0)  bloom/ (6.0–6.5+)
      reading/  listening/  speaking/  writing/
  lessons/_template/             copy this to start a new lesson
  shared/
    hub.js           the menu pages (front page, course, level, class)
    engine.js        lesson page: activities, scoring, feedback, results
    styles.css       all styling (phone first, scales up for a projector)
    assets/          logo and stickers
    activities/      one small file per activity
  _redirects         keeps old lesson links working on Netlify
  sw.js              offline copy
```

The front page is `index.html` with `shared/home.css`, `shared/home.js` the photo `shared/assets/lucas.webp` and the footer QR code
`shared/assets/qr.svg` (it opens lucaslittlegarden.com). Its levels and lesson
counts come from `catalog.json`. To change the colour around the page, edit `--surround` in `shared/home.css`.

Lessons today:
`communication/elementary/pronunciation/sheep-or-ship` (Sheep or ship?),
`communication/elementary/pronunciation/p-and-b` (Pen or Ben?),
`communication/elementary/pronunciation/r-and-l` (Right or Light?),
`communication/elementary/vocabulary-workshop/lesson-08` (Taking public transport),
`communication/elementary/vocabulary-workshop/lesson-17` (Family & friends),
`communication/pre-intermediate/vocabulary-workshop/lesson-09` (Special events),
`communication/pre-intermediate/vocabulary-workshop/lesson-24` (Books & films),
`communication/pre-intermediate/vocabulary-workshop/music` (What's your music taste?),
`communication/pre-intermediate/vocabulary-workshop/newspaper-television` (Newspaper & television),
`communication/pre-intermediate/vocabulary-workshop/phone-conversations` (Calls and email),
`communication/pre-intermediate/kb/lesson-03` (It's a housewarming party!),
`communication/pre-intermediate/kb/lesson-04` (This is my favorite song!),
`communication/pre-intermediate/kb/lesson-05` (You look tired),
`communication/pre-intermediate/kb/lesson-06` (I'm running late),
`communication/pre-intermediate/kb/lesson-15` (Holiday plans),
`communication/pre-intermediate/kb/lesson-16` (Shall we have some dessert?),
`communication/pre-intermediate/kb/long-time-no-see` (Long time no see!),
`communication/pre-intermediate/kb/city-life` (City life: living in Saigon),
`communication/intermediate/kb/lesson-01` (Introducing people),
`communication/intermediate/kb/lesson-02` (What should we do?),
`communication/intermediate/kb/unit-03` (My New Wardrobe: shopping for clothes + streetwear),
`communication/intermediate/kb/lesson-12` (Calling in sick),
`communication/intermediate/kb/unit-08` (Making dinner reservations),
`communication/intermediate/kb/extra-02` (The price of success),
`communication/intermediate/kb/extra-04` (Communicating with caution & impact),
`communication/intermediate/kb/lesson-09` (Sports and Games),
`communication/intermediate/vocabulary-workshop/lesson-17` (The impact of social media),
`communication/pre-intermediate/grammar-workshop/lesson-39` (Relative clauses 3),
`communication/pre-intermediate/grammar-workshop/verb-ing` (Verb + V-ing),
`communication/pre-intermediate/grammar-workshop/verb-object-to` (Verb + object + to),
`communication/pre-intermediate/grammar-workshop/likes-wishes` (Likes, wishes & weekend plans),
`communication/pre-intermediate/grammar-workshop/ing-or-to` (Verb + -ing or to-infinitive),
`communication/intermediate/grammar-workshop/process-paragraphs-04` (Process paragraphs),
`communication/intermediate/grammar-workshop/opinion-paragraphs-01` (Opinion paragraphs: Have your say!),
`communication/intermediate/grammar-workshop/opinion-paragraphs-02` (Opinion paragraphs 2: Fact or opinion?),
`communication/intermediate/grammar-workshop/opinion-paragraphs-03` (Opinion paragraphs 3: Free university for all?),
`communication/intermediate/grammar-workshop/opinion-paragraphs-04` (Opinion paragraphs 4),
`communication/intermediate/grammar-workshop/narrative-paragraphs-01` (Narrative paragraph),
`communication/elementary/kb/unit-01` (Spell it right!),
`communication/elementary/kb/unit-07` (How was your trip to Florida?),
`communication/elementary/kb/unit-12` (It is fantastic.),
`communication/intermediate/vocabulary-workshop/critical-thinking-01` (Generalist or specialist?),
`communication/intermediate/vocabulary-workshop/critical-thinking-03` (Money as a tool, not a goal),
`communication/intermediate/vocabulary-workshop/critical-thinking-05` (Is keeping a journal worth it?),
`communication/intermediate/vocabulary-workshop/critical-thinking-06` (The importance of mental health),
`communication/intermediate/vocabulary-workshop/critical-thinking-07` (Why do soft skills matter at work?),
`ielts/build/speaking/lesson-18` (Work and study),
`ielts/bloom/speaking/prediction-future-questions` (Prediction & future questions),
`ielts/bloom/speaking/cause-effect-questions` (Cause–effect questions),
`ielts/bloom/speaking/listing-multi-idea-questions` (Listing & multi-idea questions),
`ielts/bloom/speaking/outer-space-decision-making` (Outer space & decision making),
`ielts/boost/reading/zone-01` (The Entrance Gate),
`ielts/boost/reading/zone-06` (Writer's opinion & inference),
`ielts/boost/reading/zone-07` (The Fragments Zone),
`ielts/boost/reading/zone-08` (The Time Route),
`ielts/boost/reading/zone-09` (The Detail Minefield),
`ielts/boost/listening/lab-06` (Micro-decoding & number accuracy),
`ielts/boost/listening/lab-07` (Map listening),
`ielts/basic/writing/lesson-02` (Word forms),
`ielts/basic/writing/lesson-03` (Subject–verb agreement),
`ielts/basic/writing/lesson-06` (What should come first?),
`ielts/boost/writing/static-pie-charts` (Static pie charts),
`ielts/boost/writing/advantage-outweigh` (From listing to weighing),
`ielts/boost/writing/evidence-specificity` (Evidence, examples and specificity) and
`ielts/basic/reading/lesson-05` (Summary completion).

## Make a new lesson

1. Copy `lessons/_template` into its class folder and rename it, e.g.
   `communication/intermediate/grammar-workshop/lesson-10`.
   (Every lesson sits four folders deep, so its `index.html` works in any class folder without changes.)
2. Edit its `content.json`. Leave out any section you don't need: an activity only appears when its section has items.
3. Add one line for it in `catalog.json`, under its class path:
   ```json
   "communication/intermediate/grammar-workshop": [
     { "folder": "lesson-10", "number": "10", "title": "…", "subtitle": "…" }
   ]
   ```
   Classes with no lessons show "Coming soon".
4. Class slides: put the deck in the lesson folder as `slides.html` and add `"slides": "slides.html"` to `content.json`.
5. Share the lesson link, or one activity directly: `…/lesson-10/#quiz`.

To move a lesson to another class, move its folder and its line in `catalog.json`.
A level can give a class its own name without changing its folder: add
`"folderTitles": { "vocabulary-workshop": "Critical thinking", "grammar-workshop": "Advanced grammar for writing" }`
to that level in `catalog.json` (Intermediate and Upper-intermediate do this).
A class shows at every level of its course unless it lists some: `"levels": ["elementary"]` on the folder.

Levels that use the same book can share a class. IELTS Basic and Build use the same reading, listening and speaking book (only writing is different), so the IELTS course has:
`"shared": [{ "levels": ["basic", "build"], "folders": ["reading", "listening", "speaking"] }]`
A lesson in a shared class shows at both levels, in lesson-number order, so add it once, under either level (for example `ielts/build/speaking`). Writing is not shared: Basic and Build each keep their own writing lessons.
To add a level or class, add it to `catalog.json`, then make the folder with a copy of any menu page's
`index.html` (for example `communication/elementary/kb/index.html`, which works at that depth).

## content.json schema

| Key | Shape | Used by |
| --- | --- | --- |
| `lesson` | `{ number, title, subtitle?, teacher? }`. In `title`, `*word*` shows that word in dark yellow. | menu |
| `vocab` | `[{ word, meaning_vi, definition_en, example, image?, alt? }]`. `alt` lists other accepted spellings. `image` is a path relative to the lesson folder. | Flash cards, Type the answer, Match up, Spin the wheel, Wordsearch, Hangman, Whack-a-mole |
| `questions` | `[{ prompt, options[], answer, explanation? }]`. `answer` is the option text, or its index (0 = first). Up to 4 options. | Quiz, Open the box, Gameshow quiz, Maze chase, Airplane, Flying fruit |
| `statements` | `[{ text, isTrue, explanation? }]` | True or false |
| `sentences` | `[{ full, gapWord }]` | Unjumble, Complete the sentence, Word magnets |
| `listening` | `[{ task, say, answer, alt?, unit?, tip? }]` | Listen and type (browser voice, labelled as synthetic practice audio) |
| `ranking` | `[{ prompt, itemsInCorrectOrder[] }]` | Rank order |
| `sorting` | `[{ prompt, groups: { "group name": [items], … } }]`. 2–4 groups per set. | Speed sorting, Balloon pop |
| `speakingPrompts` | `[string]` | Speaking cards |
| `reading` | `[{ title, level?, source?, passage: [paragraph], multipleChoice: [{ prompt, options[], answer, evidence }], vocabMatch: [{ word, meaning, evidence }], shortAnswer: [{ prompt, model, evidence? }], selfCheck: [string] }]`. `evidence` is an exact phrase from the passage; it gets highlighted. Part C is self-assessed against `model` (nothing is graded automatically). | Reading comprehension |
| `slides` | optional file name of the lesson slides in the lesson folder, e.g. `"slides.html"`. Shows a "Lesson slides" button on the menu. `slidesTitle` and `slidesNote` change its text; `practiceTitle` adds a heading above the activities (Lesson 09: "Classroom lesson" / "Practice at home"). | menu |
| `links` | optional extra pages in the lesson folder, shown as big buttons under the slides button: `[{ href, title, note? }]` (IELTS Basic Writing lesson 03 links its `practice.html` workbook). | menu |
| `activities` | optional `["quiz", "flashcards", …]` to choose which activities appear and in what order | menu |
| `settings` | optional, per activity (see below) | |

### Settings (all optional)

```json
"settings": {
  "truefalse":  { "instruction": "Is this sentence right or wrong?", "trueLabel": "Right", "falseLabel": "Wrong" },
  "matchup":    { "meaning": "meaning_vi" },
  "complete":   { "extraWords": ["at", "on"] },
  "speaking":   { "seconds": 90 },
  "wordsearch": { "clues": "meaning_vi" },
  "gameshow":   { "seconds": 30 }
}
```

- `gameshow.seconds`: time per question in Gameshow quiz (default 20).
- `flashcards.mixed`: `true` makes every other card start from the meaning, so students recall the word.
- `<activity>.uses`: make one activity read a different content key, e.g. `"openbox": { "uses": "boxQuestions" }`
  gives Open the box its own questions, so it does not repeat the Quiz (IELTS Build Writing lesson 02).
- `speaking.record`: `true` adds an optional Record button. Recordings stay on the student's phone; if the browser
  blocks the microphone (some in-app browsers do), the card says so and students just speak aloud.

- `matchup.meaning`: match words to `definition_en` (default) or `meaning_vi`.
- `complete.extraWords`: extra wrong words in the bank, to make it harder.
- `speaking.seconds`: timer length on each speaking card (default 60).
- `wordsearch.clues`: list the Vietnamese meanings instead of the words, so students must know the word.

In any `prompt`, `explanation` or `text`, `___` draws a blank line and `*word*` highlights a word in yellow.

### Example: Lesson 08 (shortened; the full file is `communication/elementary/vocabulary-workshop/lesson-08/content.json`)

```json
{
  "lesson": { "number": "08", "title": "Taking *public* transport",
              "subtitle": "Which bus? Where do I get off? How much is a ticket?", "teacher": "Lucas Nguyen" },
  "settings": { "truefalse": { "instruction": "Is this sentence right or wrong?", "trueLabel": "Right", "falseLabel": "Wrong" } },
  "vocab": [
    { "word": "fare", "meaning_vi": "giá vé", "definition_en": "The money you pay for one trip.", "example": "The fare is 15,000 dong." }
  ],
  "questions": [
    { "prompt": "Which bus ___ to Ben Thanh Market?", "options": ["goes", "go", "going", "is go"],
      "answer": "goes", "explanation": "Bus = it, so we say *goes*." }
  ],
  "statements": [
    { "text": "Where do I get out of the bus?", "isTrue": false, "explanation": "Where do I *get off* the bus?" }
  ],
  "sentences": [ { "full": "How much is the fare?", "gapWord": "fare" } ],
  "ranking": [ { "prompt": "Put the taxi ride in order.",
                 "itemsInCorrectOrder": ["Ask the price.", "Get in the taxi.", "Tell the driver where to go.", "Pay the driver.", "Get out of the taxi."] } ],
  "sorting": [ { "prompt": "Get on or get in?",
                 "groups": { "get on / get off": ["bus", "metro", "train"], "get in / get out of": ["taxi", "Grab car"] } } ],
  "speakingPrompts": [ "How did you get to ISE today? How long did it take?" ]
}
```

A comma in the wrong place breaks the whole file, and the page then shows the error. Paste the file into jsonlint.com to find the line.

## Test on your computer

The page reads `content.json`, which browsers block when you double-click a file. Run a tiny local server instead.
In Terminal:

```bash
cd "$HOME/Documents/Teach/ISE English/lesson-toolkit"
```

```bash
ruby -run -e httpd . -p 8000
```

Then open http://localhost:8000/ in your browser. Press Ctrl+C in Terminal to stop the server.
To see the phone layout, open the browser's developer tools and switch to the device toolbar.

## Put it online for students

Upload the whole `lesson-toolkit` folder to any static host, for example Netlify Drop (drag the folder onto
app.netlify.com/drop) or GitHub Pages. Then send students the lesson link in Zalo or Messenger.
The fonts load from Google Fonts, so students need internet (they will have it).
Students pick course, level and class on the front page; every page has a link back up.
Links you sent before the hub (…/lessons/lesson-08/ and …/lessons/lesson-09/) still work on Netlify, thanks to `_redirects`.

Offline: on the live (https) site, `sw.js` keeps a copy of every page a student has opened, so it still works
without internet next time. Online, they always get the newest version.
The class decks (`Lesson 08 - …/index.html`, `Lesson 09 - …/index.html`) are single files with the pictures inside,
so they also work offline from a USB stick. Edit a deck in its `_build/index.src.html`, run
`perl _build/build.pl` in the deck folder, then copy the new `index.html` to the lesson folder as `slides.html`.

## In class (projector and keyboard)

| Key | Action |
| --- | --- |
| 1–4 or A–D | Choose an answer (Quiz) |
| T / F, or ← / → | Right / Wrong (True or false) |
| Space | Flip a flash card |
| → / ← | Got it / Not yet (flash cards) |
| S | Say the word aloud (flash cards) |
| Space | Spin (wheel), start or stop the timer (speaking cards) |
| 1–9 | Open a box (Open the box) |
| Letter keys | Guess a letter (Hangman) |
| 1–4, ← / → | Choose a group (Speed sorting) |
| Arrow keys or WASD | Move (Maze chase) |
| ↑ / ↓ | Change lane (Airplane) |
| Enter or → | Next |
| Esc | Back to the menu |

Text grows with the screen width. On a projector, browser zoom (Ctrl/Cmd and +) makes it bigger still.
Sounds can be switched off on the menu page.

## Adding an activity (for later batches)

1. Add a line to `CATALOGUE` at the top of `shared/engine.js`: `{ id, title, uses, unit, blurb, file? }`
   (`file` lets two activities share one script, as Word magnets shares `unjumble.js`).
2. Create `shared/activities/<id>.js`:

```js
ISE.register('myactivity', {
  start: function (ctx) {
    // ctx.items     shuffled copy of content[uses]
    // ctx.settings  content.settings[id] or {}
    // ctx.setTotal(n), ctx.mark(ok, { prompt, answer, given }), ctx.finish()
    // ctx.show(node) replaces the activity area; ctx.onKey(fn) handles keys
    // Helpers: ISE.h, shuffle, norm, rich, flash, explain, ask (one multiple-choice step),
    // board (gaps + word bank), dnd (touch drag-and-drop), rounds, countdown, speak,
    // and for arcade games: arena (prompt + play area), loop (animation), lives (hearts).
    // ctx.finish({ note: '1,230 points' }) adds a line to the results screen.
  }
});
```

## Results and the Google Sheet (later)

The results screen already builds a result object and passes it to any function registered with
`ISE.onResults(fn)`: `{ lesson, activity, score, total, percent, seconds, mistakes, finishedAt }`.
The empty `[data-slot="submit"]` box on the results screen is where a name field and a send button will go.
Nothing is collected or sent today.
