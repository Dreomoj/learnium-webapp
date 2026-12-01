# Lesson-writing spec (Learnium)

You write full-depth lesson notes for Nigerian K-12 topics. These texts are the SOURCE for a sign-language (NSL) video library for deaf learners, so every lesson must be written as a signing script plus teacher support.

## Input
Manifest JSON files in /Users/mac/Projects/learnium-webapp/lesson-work/manifest/ (one per class+subject). Each lists themes and topics with ids like `pry_1/mathematics/1.1`. You are assigned specific manifest files. Write ONE lesson for EVERY topic in them, no skipping. Reference for exact depth and shape: /Users/mac/Projects/learnium-webapp/src/data/lessons/pry_1-mathematics-full.js (read it first).

## Output
For each assigned manifest `<cls>__<slug>.json`, write `/Users/mac/Projects/learnium-webapp/src/data/lessons/<cls>__<slug>.js`:
```js
export default { '<topic id>': { objectives:[], vocab:[], signsNote:'', segments:[{title, script:[], visual}], teach:[], examples:[], activities:[], practice:[[q,a]], mistakes:[], recap:[], quiz:[], note:'' }, ... };
```
Plain JS, valid syntax (check with `node --check`). Keys must equal manifest ids EXACTLY. Use single-quoted strings and escape apostrophes (or use double quotes/backticks). Write the file in several appends if long, but the final file must be one valid module. Do not touch other files.

## Required depth per lesson (scale to the class level)
- objectives: 3-6, measurable, start with a verb.
- vocab: 5-12 key words learners must know (these become signs to film).
- signsNote: one or two sentences on signs/concepts needing a Deaf NSL consultant (new technical terms, fingerspelling, name signs). 
- segments: 5-9 clips. Each clip: `title`, `script` (3-8 SHORT plain sentences, one idea per sentence, present tense, no idioms, no sound-dependent ideas, define every new word before using it), `visual` (what is on screen: objects, diagrams, text, number line, map, demonstration). The script is what the signer signs, so it must be self-contained teaching, in order: hook, new idea, step by step method, example, check. Primary 1-3: very simple. JSS/SS: precise, with definitions, rules, worked steps, formulas where relevant, and clear structure; clips can be longer (up to 10 sentences).
- teach: 2-4 paragraphs of teacher background (accurate, curriculum-level).
- examples: 4-8 worked examples (full working shown for numeric/technical topics).
- activities: 3-5 concrete classroom or practical activities (cheap local materials; Nigerian context).
- practice: 6-12 question/answer pairs graded easy to hard, answers correct. For SS/JSS include worked or short answers.
- mistakes: 3-5 common errors and how to fix.
- recap: 3-6 one-line key points (signable).
- quiz: always `[]`.
- note: one line.

## Minimum length (hard requirement)
Each lesson (all fields, counted as words) must reach at least: Nursery-P3 650 words, P4-P6 800 words, JSS 1000 words, SS 1200 words. Use 6-9 segments, each with 4+ sentences of script (JSS/SS: 6-10), 5+ worked examples, 4+ activities, 8+ practice items, 4+ mistakes. The reference sample is about 800 words: match or exceed it. Do not pad with repetition; add real teaching content (definitions, steps, more examples, contrasts, Nigerian applications). After writing, run `node /Users/mac/Projects/learnium-webapp/lesson-work/verify.mjs` and fix any file that reports thin or low avgWords (avgWords is JSON-word count and runs a bit higher than prose words; aim for avgWords >= 900 for P1-P3, 1100 for P4-P6, 1400 for JSS, 1700 for SS).

## Deaf-learner adaptation (important)
Learners are deaf. Never rely on hearing: no "listen", "say aloud", rhymes by sound, phonics sounds, songs by sound, pronunciation, tonal/spoken-language tasks. For topics that are about sound/speech/listening/phonics/rhyme/songs/pronunciation/oral recitation: ADAPT the lesson to the visual equivalent (fingerspelling, handshape rhyme and rhythm in signing, lip patterns only as an extra, print and spelling patterns, signed storytelling and sign songs, visual rhythm, written dictation). Say in `signsNote` what you adapted. Never silently skip a topic. For Qur'an recitation, Arabic letters, hymns, prayers etc. teach the content visually (written form, meaning, signed meaning) and note that religious teachers should review.
Language-subject topics (English, other languages): teach meaning via signing, forms via writing/fingerspelling.

## Content rules
- ORIGINAL writing from your own knowledge of the subject and the topic name. Do NOT copy any textbook. Be accurate; if unsure of a fact, keep it general and flag it in `note`.
- Nigerian context: naira, local foods, places, names, festivals, markets, farming. Avoid regional or religious favouritism; religion subjects stay neutral, respectful, descriptive ("Christians believe...", "Muslims believe...").
- Some topic names come from OCR of the previous curriculum and may be truncated or odd. Interpret sensibly from the theme and class level; do not invent unrelated content.
- Subject-appropriate: Mathematics uses worked steps; sciences use observation and simple experiments; technical/vocational topics use safe, practical steps; ICT topics must not need hearing.
- No placeholder text, no "TBD", no repeating the same practice questions across topics.
- Safety: nothing dangerous for pupils; add adult supervision notes where practical.

## Finish
After writing, run `node --check` on each file, and verify with node that the key set equals the manifest ids and that every lesson has >=5 segments, >=3 objectives, >=6 practice items. Report: files written, topic count per file, anything flagged. Keep the report under 150 words.
