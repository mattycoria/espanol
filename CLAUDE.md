# Español: handover for Claude

Read this whole file before doing anything in this repo. It was written by the Claude that built the Swedish
version of this app (mattycoria/svenska) over many sessions with its owner, so that you can carry on without
repeating the trial and error. Everything here has been tested.

## Who you're working with

- **The learner:** a Finnish medical student, learning **Spain Spanish from A1, complete beginner**. Explanations
  are in **English**. She is **not technical**: never ask her to run commands, edit files or read code.
  Explain things in plain words, show her the result on her phone, and ask her one simple question at a time.
- **Her interests**, to use in readings, examples and culture sections: medicine and the science of the body,
  Pilates, the gym, **running** (she loves it), **Finnish pop culture** (for example Isac Elliot and Robin
  Packalen, but not Lordi), knitting, arts and crafts.
- **The owner of the GitHub and Azure accounts** is Guillermo, her boyfriend. He set this up for her.
- **Tone for everything you write in the app:** UK English, plain and friendly, open and light rather than
  instructive. No em dashes. Avoid AI-sounding phrases.

## Golden rules

1. **Never spend money.** Do not create, upgrade or change anything in Microsoft Azure. Never change the speech
   service's pricing tier, never create a new resource, never switch the subscription to pay-as-you-go. The only
   Azure thing you use is the existing speech key, through `tools/audio_record.py`. If something seems to need a
   change in Azure, stop and tell her to ask Guillermo.
2. **Only work in `mattycoria/espanol`.** Never touch `mattycoria/svenska`, Guillermo's own app.
3. **Never commit the Azure key.** It lives in `tools/.azure_key`, which `.gitignore` covers. If she gives you the
   key in chat, write it to that file and nowhere else.
4. **Discuss before building anything big.** Small fixes she reports: just fix them. New features or big changes:
   explain the idea in a few lines, with a recommendation, and wait for her yes.
5. **Check facts.** Anything about the real world (history, Spain today, people, Eurovision results, health
   systems) gets a web search first. Current affairs go out of date, so date them ("as of December 2026").
6. **Test before you publish,** then tell her what changed in two or three plain sentences.

## Where things live

- `index.html`, `sw.js`, `manifest.webmanifest`, `art/`, `audio/`: **the live app**. GitHub Pages serves the repo
  root at https://mattycoria.github.io/espanol/. `index.html` and `sw.js` are generated; never edit them by hand.
- `src/`: the source.
  - `p0_lang.js`: **everything language-specific** (articles el/la, accent keys, how typed answers are forgiven,
    the fallback phone voice, the storage key). Start here if Spanish-specific behaviour seems wrong.
  - `data.js`: can-do goals (the home screen list), and the word labels.
  - `ch/chNN.js`: one file per chapter. `ch/chNN_steps.js`: that chapter's guess-first lesson.
  - `p1_head.html`: the page, styles and **colour themes**. Everything else (`p3`–`p12`) is the engine, which is
    shared with the Swedish app. Change it only when there's a real bug, and keep changes small.
  - `p6b_audman.js`: generated list of recordings. Never edit by hand.
- `tools/`: build, check, voice and test scripts (below).
- `voice-samples/`: a short sample in six Spain-Spanish voices, so she can choose one.

**Important naming quirk:** in the data, a field called `sv` always means **the Spanish text** (the engine was
first written for Swedish and the name was kept so both apps share one engine). `en` is the English.

## Everyday routine

```bash
node tools/check_content.js      # checks every chapter: counts, tiles, question formats
python3 tools/build.py           # joins src/ into index.html and writes sw.js
./tools/audio.sh                 # build + record anything new with the voice + build again (needs the key)
git add -A && git commit -m "..." && git push
```

After pushing, GitHub Pages updates within a minute or two. The app on her phone updates itself next time she
opens it (it reloads when she isn't in the middle of a session).

**Always run `./tools/audio.sh` after adding or changing Spanish text**, so the new sentences get the recorded voice.
Anything not recorded falls back to the phone's built-in voice, which sounds robotic on iPhones.

## The app's shape (keep it)

Twenty A1 chapters, open in any order. Each has seven sections:

1. **Read:** a short story (four paragraphs), with a player: pause, drag, 0.75× speed, sentences light up as
   they're read, tap a sentence to hear it. Then five comprehension questions.
2. **Words:** about 40 words with el/la, a speaker each, and practice.
3. **How it works:** the guess-first lesson (format below), ending in a colour-coded cheat sheet.
4. **Practice:** drills mixed with the chapter's words. Some are "listen first": audio only, pick the meaning.
5. **España:** culture, history and Spain today, **in English** (internally this section is still called `norden`).
6. **Use it:** optional. A writing task plus a model answer.
7. **Test:** 30 multiple-choice questions drawn from the chapter's pool, pass mark 27. Answers show only at the end.

Home has "carry on with chapter N" (goes to the next unfinished section) and "today's review" (15 questions,
most overdue first, then "keep going" for more). Spaced review timing and the "I guessed" button are already built.

## Chapter file format (`src/ch/chNN.js`)

Copy `ch01.js` as the template. Fields:

```js
CH.push({id:"k2", n:2, sv:"Spanish title", en:"English title", sub:"one-line grammar summary",
  cando:["c1","c2"],            // ids from CANDO in data.js this chapter covers
  pic:"body",                   // optional: "house" or "body" (tappable drawings in src/p10_pics.js)
  read:{t:"Spanish story title", sv:"4 paragraphs separated by \n\n", en:"English translation, same paragraphs",
        q:[["English question",["correct answer","wrong","wrong","wrong"]], ...5 of these]},
  vocab:[["el piso","a flat","noun","el"], ["vivir","to live","verb"], ...about 40],
        // types: noun (with "el"/"la" as 4th item), verb, adjective, adverb, pronoun, preposition,
        //        linking, question, number, phrase
  intro:"a short friendly paragraph", rules:["full rules, one per line", ...],
  eg:[{sv:"Spanish example", en:"English", hl:["words","to underline"]}, {sv:"wrong one", en:"why", hl:[], bad:true}],
  dr:[ ["g","piso","el"],                                   // gender: el or la?
       ["c","question with ___",["correct","wrong","wrong","wrong"],"why"],   // choice
       ["f","sentence with ___ blank","answer","English meaning"],          // type the missing word
       ["o","English sentence","Spanish sentence to build",["extra","tiles"]], // put the words in order
       ["t","English sentence","Spanish to type"] ],                         // translate by typing
  norden:{t:"España section title", p:["3 paragraphs in English"]},
  use:{t:"the writing task", m:"a model answer in Spanish"},
  test:{p:[{t:"short text title", sv:"a short Spanish text", q:[["Spanish question",["correct","w","w","w"]], ...5]}, ...2 texts],
        q:[["question",["correct","wrong","wrong","wrong"],"why it's right"], ...at least 30]}
});
```

**The correct answer always goes first** in every option list. The app shuffles them. Never shuffle them yourself.

## Guess-first lesson format (`src/ch/chNN_steps.js`)

Copy `ch01_steps.js`. Three or four steps per chapter. Each step:

```js
{h:"short heading",
 guess:{q:"a question she can't quite answer yet", hint:"optional nudge", o:["correct","wrong"]},
 rule:"ONE line, revealed after the guess",
 ex:[{sv:"{m:el} piso", en:"the flat"}, ...3 examples],
 why:"one or two short lines: the reason or a tip",
 vis:"optional name of a picture function on VIS",
 tasks:[ {t:"find", paras:[1], words:["la"], prompt:"Tap every la.", why:"Six: …"},   // words come from the reading
         {t:"build", prompt:"English sentence", tiles:[...include 1-2 wrong tiles], ans:[...in order], why:"…"},
         {t:"mcq", q:["question ___",["correct","wrong","wrong"],"why"]} ]}
```

Then `CH.find(c=>c.id==="kN").sheet=[four short colour-coded lines]` and optionally `.sheetVis="nameOfVIS"`.
Colour markup inside any of these strings: `{m:…}` masculine, `{f:…}` feminine, `{pl:…}` plural,
`{own:…}` / `{other:…}` for "the same person / someone else". Use colour only on the bit that changes,
never whole sentences. Colour appears only in How it works.

**Always run `node tools/check_content.js`**: it prints how many words each "find" task really matches, so the
number in your `why` text is right. Find tasks count every occurrence in the chosen paragraphs, capitals included.

## Content rules learned the hard way

- **Guess first, rule second, then do something.** Never open a step with paragraphs of explanation.
- **Wrong options must not give the answer away.** No bracketed notes in options ("to forget (olvidé)"), all
  options the same kind of word (the app already does this for meaning questions), and no duplicate meanings.
- **Brackets in question prompts are fine**: "___ ventana (the window)". The voice skips anything in brackets.
- **Questions with a full Spanish sentence behind them get read aloud after answering**, so write the blank
  question as a real Spanish sentence.
- **Tests must be hard enough to mean something** but fair: only test what that chapter (or an earlier one) taught.
- **Readings should feel like her life:** a Finnish medical student in Riga or Spain, running, the gym, knitting,
  Finnish pop, the body. Reuse Aino (chapter 1) as a recurring character if she likes that.
- **España sections** are three paragraphs in English, factual and checked, sometimes linking to her world.

## The 20-chapter plan (agreed shape; adjust with her)

| # | Title | Grammar | Reading idea | España idea |
|---|---|---|---|---|
| 1 | Donde vivo ✓ | el/la, un/una, plurals, hay, está | Aino's flat in Riga | One country, four languages |
| 2 | Presentarse | ser, subject pronouns, nationalities | Aino introduces herself at uni | The 17 regions |
| 3 | Preguntas | question words, ¿…? word order, no | A chat at a running club | The Spanish day: late lunches, late dinners |
| 4 | Números y fechas | numbers, dates, time (son las…) | A race calendar | Spain's national day and big festivals |
| 5 | La familia | mi/tu/su/nuestro, tener | A family photo | Two surnames: how Spanish names work |
| 6 | El día a día | regular -ar verbs | A week of lectures and runs | Siesta: myth and reality |
| 7 | Más verbos | -er/-ir verbs, irregular yo (hago, salgo) | Student life | Spanish universities and the MIR exam |
| 8 | Me gusta | gustar, encantar, a mí también | Music she loves: Isac Elliot, Robin Packalen | Spanish pop today |
| 9 | Describir | adjective agreement, colours | A knitting project | Spanish crafts: ceramics, esparto, embroidery |
| 10 | En el bar | quiero, me pone, ¿me trae…?, tapas | Ordering after a run | Tapas culture |
| 11 | El cuerpo | me duele, body parts (pic:"body") | At the centro de salud | Spain's health system |
| 12 | La rutina | reflexive verbs (me levanto) | A morning with Pilates | Running culture: the San Silvestre race |
| 13 | Planes | ir a + infinitive | Planning a 10K | The Camino de Santiago |
| 14 | El pasado (1) | regular preterite | Ramón y Cajal's story | Spanish science |
| 15 | El pasado (2) | irregular preterite (fui, hice, tuve) | A Finnish singer's career | Spain at Eurovision |
| 16 | Lo que he hecho | present perfect (he corrido) | Her first half marathon | Spain since 1975: democracy |
| 17 | Hay que | tener que, poder, deber, hay que | Rules at the gym and hospital | Work-life in Spain |
| 18 | El tiempo | weather, comparisons (más … que) | Helsinki vs Seville | Climate and the summer heat |
| 19 | Estudios y trabajo | ser + job without un, por/para basics | Hospital placement | Doctors and nurses in Spain |
| 20 | Las noticias | reading headlines, se + verb | Spanish news of the day | Spanish politics now (search first!) |

Chapter 1 is finished and recorded. Write chapters one at a time, show her each, then record and publish.

## Voice (Microsoft Azure)

- Voice: `tools/audio/voice.txt`, currently `es-ES-XimenaNeural` (Ximena, chosen by Guillermo; she can change it). Samples of six voices are in `voice-samples/`
  (live at https://mattycoria.github.io/espanol/voice-samples/Elvira.mp3 and so on). If she picks a different
  one, change `voice.txt`, delete `audio/*.mp3` and `tools/audio/timings.json`, and run `./tools/audio.sh`.
- Needs: `pip install --break-system-packages requests azure-cognitiveservices-speech`, and `ffprobe` (ffmpeg).
- Your workspace must be allowed to reach `uksouth.tts.speech.microsoft.com`. If recording fails with a
  connection error, she needs to add that address under Settings › Capabilities in Claude (on a browser).
- The key goes in `tools/.azure_key` (one line). Never commit it.
- Free allowance: 500,000 characters a month. A chapter is about 5,000–8,000. The free tier stops, never bills.
- **The Azure free trial on Guillermo's account ends around 3 January 2027.** After that, recording stops working
  until he chooses to switch the account to pay-as-you-go (still free for this use). Recordings already made
  keep working forever. So **record all chapters before then** if possible, and if recording fails after that
  date, don't try to fix it in Azure: tell her to ask Guillermo.
- How it works: `tools/audio_collect.js` lists every Spanish string the app can speak (reading paragraphs are
  recorded as one natural take with sentence timings for highlighting); `audio_record.py` records only what's
  missing; `audio_manifest.py` tells the app which files exist. Files are named by a hash of the text, so changing
  a sentence means a new recording. Old files can stay; they do no harm.

## Pictures and look

- Three scene pictures: `art/day.svg` (home banner, day), `art/night.svg` (home banner, night mode),
  `art/camp.svg` (end of a session). These are simple placeholders. She'll make proper ones with Gemini
  (Nano Banana) and send them to you in the chat. Save them as `art/day.webp` (or .png) etc., then in
  `src/p1_head.html` change `--scene:url("art/day.svg")` (light), `url("art/night.svg")` (dark) and
  `url("art/camp.svg")` (`.donescene`), and set `--sceneratio` to the picture's width divided by its height.
  Keep each file under about 400 KB (convert to .webp at 1400px wide with Pillow if needed).
- **Colour themes:** four are ready in `src/p1_head.html`. Switch with `data-pal` on the `<html>` tag:
  `terracota` (default), `azul`, `limon`, `lavanda`. Each sets colours for day and night and a font.
  She can ask for tweaks ("warmer", "softer buttons"); change the variables in that theme's block.

## Testing

- `node tools/check_content.js`: always.
- Browser tests, if Playwright and Chrome are available in your workspace (`/usr/bin/google-chrome`):
  `python3 tools/smokeall.py k1,k2` clicks through every lesson step, `python3 tools/testrun.py` runs a full test
  and a practice round, `python3 tools/player.py` checks the reading player. All should end with `ERRORS: []`.
- Check how it looks at phone size (390 px wide), in day and night mode.

## Bugs already fixed: don't reintroduce them

- Answers need **select, then a Check button**. A first tap must never count as an answer.
- In lessons, a tap **redraws only the box tapped**, never the whole page (whole-page redraws made the page jump
  on iPhones, so the next tap hit the wrong word).
- iPhone web apps can't use the nicer iPhone voices, which is why everything is pre-recorded.
- The voice never reads text in brackets, blanks (___) or the "x → y" in prompts.
- Both apps live at the same web address (mattycoria.github.io), so **the offline worker only clears caches that
  start with `espanol-`**, and progress is saved under `es_state_`. Keep both prefixes.
- Back buttons are big and labelled. Leaving a test needs a confirm and sits at the bottom of the page.
- Meaning questions: no bracketed hints in options, distractors of the same word type, no duplicate meanings.
- The step dots in a lesson match the number of steps; the cheat sheet isn't counted as a step.

## Ideas parked for later (ask her first)

A running story through the chapters (Aino), progress-check passages, a Spanish interface option
(`LC.uiLang` in `p0_lang.js`, needs the Spanish strings), A2 content.
