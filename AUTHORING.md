# Authoring content for Renaissance Labs · Psychology

One JSON file per item, in `data/<kind>/<slug>.json`. Run `python3 tools/check.py` (or `python3 tools/check.py <kind>`) before you finish. It must print `OK` for your kind.

The site has two jobs: teach the whole field of psychology, and help a person heal and grow. The founder is a licensed clinical psychologist and reviews everything before it ships.

## Rules of truth

- Write only what is established in the field. If you are not sure of a number, a date or who did a study, leave it out.
- No invented statistics, effect sizes, sample sizes or quotations.
- Sources are real citations in the form `Author, A. (Year). Title. Journal or Publisher.` No URLs and no DOIs.
- Where a famous finding has failed to replicate or is disputed (ego depletion, power posing, Stanford prison experiment, growth-mindset effect sizes, the 5-stage grief model, learning styles, etc.), say so plainly. `status` on findings is one of `robust`, `mixed`, `contested`.
- No diagnosis of the reader. No medication advice beyond saying that medication exists and is a decision to take with a doctor.

## Voice

- Plain, warm, concrete. Short sentences. Second person ("you") on heal, practice and grow pages. Third person on area and therapy pages.
- Lead with recognition: what it is like from the inside, then why it makes sense, then what to do.
- Banned patterns: "It's not X, it's Y" contrasts; aphorisms as paragraph endings; groups of three for rhythm; rhetorical questions; em dashes (use commas, colons or full stops); the words "journey", "toolkit", "powerful", "delve", "navigate", "unlock", "embrace", "tapestry", "landscape", "crucial", "transformative".
- No "this is not therapy / not medical advice" disclaimers. The site has one Help page for that. `more_help` on struggle pages says in plain terms when it is worth seeing a professional and what kind of help exists.
- American spelling (behavior, center).
- Strings are plain text. No Markdown, no HTML. Paragraph fields are arrays of strings, one string per paragraph.

## Fixed slugs (use only these for cross-links)

STRUGGLES: anxiety-and-worry, panic, low-mood, burnout, shame-and-self-criticism, loneliness, grief, trauma, sleep, anger, social-anxiety, procrastination, relationships-and-attachment, rumination, attention-and-focus, obsessions-and-compulsions, health-anxiety, habits-and-cravings, perfectionism, envy-and-comparison

PRACTICES: slow-breathing, grounding-54321, muscle-relaxation, body-scan, breathing-space, self-compassion-break, loving-kindness, compassionate-letter, leaves-on-a-stream, urge-surfing, name-the-feeling, thought-record, worry-time, problem-solving, activity-plan, fear-ladder, opposite-action, values-compass, if-then-plans, three-good-things, expressive-writing, best-possible-self, sleep-window, mood-check-in, reaching-out

THERAPIES: cbt, behavioral-activation, exposure-therapy, act, dbt, compassion-focused-therapy, mindfulness-based-cognitive-therapy, emdr, trauma-focused-cbt, psychodynamic-therapy, interpersonal-therapy, schema-therapy, emotionally-focused-therapy, motivational-interviewing, cbt-for-insomnia, family-and-systemic-therapy, person-centered-therapy

GROW: values-and-meaning, self-compassion, habits, attention-and-flow, courage, secure-relationships, emotional-skill, body-basics, goals-and-motivation, gratitude-and-savoring, learning-how-to-learn, creativity, strengths, perspective-and-wisdom

AREAS (APA PsycInfo classification codes): 2100 General Psychology, 2200 Psychometrics & Statistics & Methodology, 2300 Human Experimental Psychology, 2400 Animal Experimental & Comparative Psychology, 2500 Physiological Psychology & Neuroscience, 2600 Psychology & the Humanities, 2700 Communication Systems, 2800 Developmental Psychology, 2900 Social Processes & Social Issues, 3000 Social Psychology, 3100 Personality Psychology, 3200 Psychological & Physical Disorders, 3300 Health & Mental Health Treatment & Prevention, 3400 Professional Psychological & Health Personnel Issues, 3500 Educational Psychology, 3600 Industrial & Organizational Psychology, 3700 Sport Psychology & Leisure, 3800 Military Psychology, 3900 Consumer Psychology, 4000 Engineering & Environmental Psychology, 4100 Intelligent Systems, 4200 Forensic Psychology & Legal Issues

FILMS (optional `film` field): act-first, attachment-heal, burnout, emotion-regulation, envy, fool, future, how-the-mind-processes-information, memory, mind-making-up-stories, not-alone, old-friend, present, intelligence

## Schemas

Lengths are targets. `[..]` means array.

### areas/<code>.json
```
{ "code": "2300", "name": "Human Experimental Psychology",
  "short": "Perception, attention, memory, thinking",          // <= 6 words, for the map tile
  "line": "one sentence: what this area studies",              // <= 30 words
  "summary": ["para", "para", "para"],                         // 2-3 paragraphs, 60-110 words each: what it studies, how, why it matters
  "questions": ["..."],                                        // 4-6 open or central questions, each one sentence
  "ideas": [ {"name": "Working memory", "text": "2-4 sentences explaining it so a newcomer gets it"} ],   // 7-10
  "findings": [ {"claim": "short statement", "detail": "2-3 sentences: what was done, what was found", "status": "robust|mixed|contested", "note": "optional: one sentence on replication or dispute", "source": "citation"} ],  // 6-8
  "people": [ {"name": "Hermann Ebbinghaus", "years": "1850-1909", "for": "one line"} ],   // 5-8
  "methods": ["Reaction-time experiments", "..."],             // 4-7 short phrases
  "use": [ {"title": "short", "text": "2-3 sentences: something from this area a person can use in their own life"} ],  // 2-4
  "related": {"struggles": [..], "practices": [..], "therapies": [..], "grow": [..]},   // slugs from the lists above, 0-4 each, only real connections
  "reading": ["Author (Year). Book title. Publisher."] }       // 3-5 well-known books or reviews
```

### struggles/<slug>.json
```
{ "slug": "panic", "title": "Panic",
  "line": "one sentence of recognition, second person",        // <= 25 words
  "feels": ["how it shows up, from the inside", "..."],        // 5-7 short items
  "sense": ["para", "para"],                                   // why this makes sense: 2-3 paragraphs, 50-100 words each
  "loop": [ {"label": "Body sensation", "text": "one sentence, concrete", "practice": "slow-breathing or null"} ],  // 4-5 steps of the cycle that keeps it going, in order, last feeds the first. `practice` = the practice that interrupts this step, or null. At least two steps have a practice.
  "helps": [ {"title": "short imperative", "text": "2-4 sentences, concrete, doable today", "practice": "slug or null"} ],   // 4-6
  "someone": ["para"],                                         // 1-2 paragraphs: how to help someone you love who has this
  "more_help": ["para"],                                       // 1-2 paragraphs: when it is worth seeing a professional, what works
  "therapies": [..], "grow": [..], "areas": ["3200"], "film": "slug or null",
  "sources": ["citation"] }                                    // 3-6
```

### practices/<slug>.json
```
{ "slug": "slow-breathing", "title": "Slow breathing", "minutes": 5,
  "kind": "body|attention|thinking|doing|writing|connection",
  "line": "one sentence: what you do and what it is for",
  "why": ["para", "para"],                                     // how it works, 2 paragraphs, 50-90 words each
  "steps": ["..."],                                            // 3-6 plain instructions for doing it without the tool
  "tips": ["..."],                                             // 2-4: common snags and what to do
  "evidence": "2-3 sentences on what the research supports, honest about limits",
  "struggles": [..], "therapies": [..],
  "sources": ["citation"],                                     // 2-4
  "widget": { ... } }                                          // see below
```
Widget types (exactly one):
- `{"type":"breath","inhale":4,"hold":0,"exhale":6,"hold2":0,"minutes":5}`
- `{"type":"guided","steps":[{"text":"what the screen says, 1-2 sentences","seconds":40}]}`  8-14 steps. `seconds` omitted means the person taps to continue (use that when they need to do or notice something at their own pace).
- `{"type":"worksheet","save":true,"fields":[{"id":"situation","label":"What happened?","hint":"one line of help","type":"text|textarea|scale|choice","min":0,"max":100,"options":["a","b"]}],"closing":"one sentence shown after saving"}`  3-7 fields. `scale` needs min and max; `choice` needs options.
- `{"type":"writing","minutes":15,"prompt":"the instruction","save":false}`
- `{"type":"ladder"}` (fear-ladder), `{"type":"values","domains":["Family","Friends", ...8-10]}` (values-compass), `{"type":"sleep"}` (sleep-window), `{"type":"mood"}` (mood-check-in), `{"type":"feelings","families":[{"name":"Fear","words":["uneasy","nervous","worried","anxious","afraid","panicked"]}]}` (name-the-feeling, 6-8 families, 6-8 words each, mild to strong)

### therapies/<slug>.json
```
{ "slug": "act", "name": "Acceptance and commitment therapy", "abbr": "ACT",
  "line": "one sentence: the core idea",
  "idea": ["para", "para"],                                    // the model of suffering and change, 2-3 paragraphs
  "room": ["what actually happens in sessions, concretely", "..."],   // 4-6 items, one or two sentences each
  "for": ["what it is used for"],                              // 3-7 short items
  "evidence": ["para"],                                        // 1-2 paragraphs, honest: where the evidence is strong, where thin
  "length": "typical format and length, one sentence",
  "origins": "who developed it and when, 1-2 sentences",
  "struggles": [..], "practices": [..], "areas": ["3300"],
  "sources": ["citation"] }                                    // 3-5
```

### grow/<slug>.json
```
{ "slug": "habits", "title": "Habits",
  "line": "one sentence, second person",
  "what": ["para", "para"],                                    // what it is and why it matters, 2 paragraphs
  "science": [ {"claim": "short", "detail": "2-3 sentences", "status": "robust|mixed|contested", "source": "citation"} ],  // 3-5
  "do": [ {"title": "short imperative", "text": "2-4 sentences", "practice": "slug or null"} ],   // 4-6
  "watch_out": ["one or two sentences each: a common way this goes wrong"],   // 2-3
  "struggles": [..], "areas": [..], "film": "slug or null",
  "sources": ["citation"] }
```

## Deep part pages (added later): parts/<slug>.json

The site is now organised as a map of the parts of a human mind (`data/mind.json`: 22 parts in 6 layers, each with a short `does`, `sounds`, `needs`). A part page already shows that short text. `data/parts/<slug>.json` adds the depth below it. Read the part's entry in `data/mind.json` first and stay consistent with it; do not repeat it.

The reader is a person trying to understand themselves, not a student. Explain the mechanism so that they can recognize it running in their own day. Second person is fine throughout. Name researchers only where it helps. All truth and voice rules above apply.

PART slugs: language, inner-voice, thinking, imagination, self-story, values, control, temperament, attachment, other-minds, belonging, attention, perception, memory, learning, alarm, drive, soothing, emotions, energy, sleep, body-sense

```
{ "slug": "alarm",
  "how": ["para", "para", "para"],                             // How it works: the mechanism, step by step, 3-4 paragraphs of 60-110 words, with one concrete everyday example
  "ideas": [ {"name": "False alarms by design", "text": "2-4 sentences"} ],   // 5-7 ideas a person needs to understand this part
  "findings": [ {"claim": "short", "detail": "2-3 sentences: what was done, what was found", "status": "robust|mixed|contested", "note": "optional", "source": "citation"} ],  // 4-6
  "brain": ["para"],                                           // In the brain and body: 1-2 paragraphs. Name structures and chemistry only where well established, and say plainly that functions are spread over networks and no part of the mind sits in one spot. No "the amygdala is the fear center" simplifications without the caveat.
  "life": ["para"],                                            // Across a life: 1-2 paragraphs on how this part develops from infancy to old age and what shapes it
  "myths": [ {"myth": "what people commonly believe", "truth": "2-3 sentences on what is the case"} ],   // 2-4
  "notice": ["..."],                                           // Catching it in yourself: 4-6 concrete signs that this part is running right now, second person, one sentence each
  "with_others": ["para"],                                     // 1 paragraph: how this part of you meets the same part in other people (in a couple, a family, a team)
  "reading": ["Author (Year). Title. Publisher."] }            // 2-4 books a general reader could pick up
```
