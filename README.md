# Mike's Study App

A single-page study app, styled as a hand-made notebook. It covers WGU courses (C955, D335, C949, D427, D280, D326, D279, D479, D286), general knowledge, CompTIA A+, interview prep, hands-on circuit and code labs, languages, LLM prompt engineering, and Claude commands.

## Features

- **Study sessions**: pick a class or topic and start a set. Banked courses use a question bank you can edit; C955 generates fresh questions each set.
- **Practice tests**: 15 questions per set by default. C955 focus options cover conditional probability (including Bayes' rule), empirical rule, drawing and sample space, regression and correlation, median and mode, and inequality graphs.
- **D335 Python**: 191 practice questions you can filter by WGU competency, by *What prints?* tracing, or by stockroom examples, plus 29 exact-output coding drills. *Practice exam* draws 30 questions across all three competencies (C1 12, C2 10, C3 8) and scores each one that run Python in the browser. See [docs/d335-stage1-map.md](docs/d335-stage1-map.md) for how they map to the competencies and to Stage 1 of the Python learning path.
- **C949 Data Structures and Algorithms I**: 215 practice questions on Big-O, arrays, linked lists, stacks, queues, hashing, trees, heaps, graphs, sorting, searching and recursion, filterable by WGU competency or structure, plus 25 Python drills (build a stack, hash table, BST or heap; trace sorts and binary search). *Practice exam* draws 40 questions across the competencies (C1 10, C2 18, C3 12) and scores each one. See [docs/c949-map.md](docs/c949-map.md).
- **CompTIA A+ plan**: an 18-week plan (Dec 21, 2026 to Apr 24, 2027) on the General knowledge page, with a done box for each week and a **practice** button that opens that week's questions. Two decks back it: A+ Core 1 (220-1201, 201 questions) and A+ Core 2 (220-1202, 110 questions), each filterable by plan week. Week 1 starts with a **baseline**: 30 Core 1 questions weighted like the exam (Mobile 4, Networking 7, Hardware 8, Virtualization and cloud 3, Troubleshooting 8), scored by domain with the weakest marked. Week 1 also has **flashcards** (34 cards) and a 12-question **quiz** scored by objective, both covering every bullet of Core 1 domain 1.0, Mobile Devices (objectives 1.1 to 1.3, CompTIA document version 4.0). Weeks 2 and 3 do the same for domain 2.0, Networking: week 2 has 27 cards and a 12-question quiz (objectives 2.1 and 2.2), week 3 has 57 cards and an 18-question quiz (objectives 2.3 to 2.8). Each deck keeps its own pile. A missed card goes to the back of the pile until you get it, and a missed quiz question joins spaced review. Week 8 opens the same exam again as Core 1 practice. Week 16 opens a Core 2 **practice exam** scored the same way: 30 questions (Operating systems 9, Security 8, Software troubleshooting 7, Operational procedures 6), drawn fresh each time. Questions are original, in CompTIA style, not real exam items. Ticked weeks are saved in the browser.
- **Reasoning drills**: Quantitative reasoning (109 questions: percents, fractions, ratios, rates, averages, exponents, algebra, units) and Fluid reasoning (80 questions: number and letter series, 3×3 number matrices, deduction, odd one out, analogies). 20 per set by default, timed by the normal timer, no calculator. Scores land in Test history under QUANT and FLUID, so the results export picks them up.
- **Interview prep**: 22 questions for IT support, systems and test technician interviews, built from Mike's own background. The right answer is the core of the answer; the explanation holds the full model answer.
- **Start today:** one button opens 5 questions, one at a time. Due misses from every class come first, then this week's A+ topic and the class you have open, in turn. These sets update spaced review but aren't added to Test history.
- **Typed answers:** start-today sets ask you to type first. Case, punctuation and small typos are forgiven, and unclear answers are shown next to the correct one for you to judge. Turn it on for a class's normal sets in **edit set**.
- **Spaced review**: missed questions come back on a Leitner schedule (same day, then 1, 3, 7 and 16 days) mixed into new sets, or on their own with **review due**.
- **Teacher-style corrections**: red pen for wrong answers, green for correct, and an animated handwritten final grade.
- **Test results**: numbered test history, charts aligned to graph paper, and a per-test review of questions.
  - **Missed only / show all** toggles the review.
  - **Practice missed** starts a new set made only from that test's missed questions.
- **Hands-on labs**: 24 builds in **Circuit and code lab**. The wiring and multimeter labs are also in the electrical deck, and the code and logic labs in the embedded deck. A simulation checks them, so any working answer counts.
  - **Wiring**: join lamps, switches and an LED.
  - **Multimeter**: set the dial, place the probes, pull links to measure current, and find faults.
  - **Logic gates**: wire AND, OR, NOT, NAND and XOR gates.
  - **Code**: write Arduino-style code for a bulb and switch.
- **Session editor** (edit on any session): set questions per set, instant or button checking, topic filters, and per-question include/exclude, edit, or add for banked decks.
- **General knowledge, languages, prompt engineering, Claude commands**: extra decks outside the curriculum, with scores saved to Test results.
- **Degree progress**: a term-by-term tracker for the B.S. Software Engineering plan. Click a course's circle to mark it planned, in progress, or passed.
- **Settings**: background style, background opacity, background motion, and **backup export/import** (see below).

## Backup

Open **settings** → **Backup**:

- **export** downloads a JSON file with test results, session settings, degree progress, display preferences, spaced review, Python drills, and A+ plan progress.
- **import** loads a backup file. Tests already in this browser are kept, and only new tests are added. Session settings, degree progress, and display preferences from the file replace the current ones. Spaced review, drills and plan progress are merged. The page reloads when the import finishes.

## Run it

Open `index.html` in a browser, or host the folder as a static site (for example, GitHub Pages).

```
index.html          the whole app (HTML, CSS, JS)
bg/classroom.png    background image for the "classroom" style
docs/               study notes (D335 and C949 competency maps)
tests/              automated checks (question banks, generators, labs, backup, practice mode)
```

## Tests

Requires Node.js 18 or later. No install step is needed.

```bash
npm test
```

The tests load the app's script into a Node VM with a DOM stub. They check that every bank question is well-formed, that generated and bank sets have valid answers, that the A+ flashcards cover every mobile devices and networking objective, and that practice-missed and backup import behave as expected.

CI runs those plus these checks:

```bash
node tests/check_scripts.mjs   # every inline script parses
node tests/check_sr.mjs         # spaced review schedule
python3 tests/check_bank.py    # D335 and C949 answers and drill solutions are right
node tests/check_aplus.mjs      # A+ decks, plan weeks, topic menus and the interview deck line up
node tests/check_exams.mjs      # weighted baseline and practice exams draw the right mix
```

The Python coding drills load Pyodide from cdn.jsdelivr.net the first time you run one, so they need an internet connection.

## Adding a lab

A lab question is a bank row with a sixth field naming an entry in `LABS`:

- `kind:'wire'` lists `parts` with positions, a solution `sol`, and a `check`. `labTable(s => s.S1 && s.S2)` tests every switch combination.
- `kind:'wire'` with `gate:1` uses inputs, outputs and gates. `labTruth(s => ({Q: s.A && s.B}))` tests the whole truth table.
- `kind:'meter'` has fixed `wires` (and `art`, the path that draws them), a starting state `start`, optional `fault` resistances and `ask` answers, and a `check` that gets the settings and the reading.
- `kind:'code'` lists inputs `in`, starting code `start`, `sol`, and a `check`. The code runs in a small built-in interpreter that supports variables, `if`/`else`, functions without parameters, `pinMode`, `digitalRead`, `digitalWrite` and `millis`.

`npm test` confirms that each solution passes and each starting point fails.

## Data storage

When it runs as a Claude artifact, test history, spaced review and degree progress sync to the artifact's database. Run standalone, the app saves everything in the browser's `localStorage`, so data stays in that browser. Use **export** in settings to keep a copy.
