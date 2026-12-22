# Mike's Study App

A single-page study app for WGU courses (C955 Applied Probability and Statistics, plus Term 6 practice banks such as D335 Python and C949 Data Structures and Algorithms), styled as a hand-made notebook.

## Features

- **Practice tests**: 15 randomly generated questions per set. Choose a topic focus (mixed, conditional probability, empirical rule, drawing and sample space, regression and correlation, median and mode, inequality graphs). Conditional probability sets include Bayes' rule questions.
- **D335 Python**: 191 practice questions you can filter by WGU competency, by *What prints?* tracing, or by stockroom examples, plus 29 exact-output coding drills. *Practice exam* draws 30 questions across all three competencies (C1 12, C2 10, C3 8) and scores each one that run Python in the browser. See [docs/d335-stage1-map.md](docs/d335-stage1-map.md) for how they map to the competencies and to Stage 1 of the Python learning path.
- **C949 Data Structures and Algorithms I**: 215 practice questions on Big-O, arrays, linked lists, stacks, queues, hashing, trees, heaps, graphs, sorting, searching and recursion, filterable by WGU competency or structure, plus 25 Python drills (build a stack, hash table, BST or heap; trace sorts and binary search). *Practice exam* draws 40 questions across the competencies (C1 10, C2 18, C3 12) and scores each one. See [docs/c949-map.md](docs/c949-map.md).
- **CompTIA A+ plan**: an 18-week plan (Dec 21, 2026 to Apr 24, 2027) on the General knowledge page, with a done box for each week and a **practice** button that opens that week's questions. Two decks back it: A+ Core 1 (220-1201, 109 questions) and A+ Core 2 (220-1202, 49 questions), each filterable by plan week. Week 1 starts with a **baseline**: 30 Core 1 questions weighted like the exam (Mobile 4, Networking 7, Hardware 8, Virtualization and cloud 3, Troubleshooting 8), scored by domain with the weakest marked. Questions are original, in CompTIA style, not real exam items. Ticked weeks are saved in the browser.
- **Interview prep**: 22 questions for IT support, systems and test technician interviews, built from Mike's own background. The right answer is the core of the answer; the explanation holds the full model answer.
- **Spaced review**: missed questions come back on a Leitner schedule (same day, then 1, 3, 7 and 16 days) mixed into new sets, or on their own with **review due**.
- **Teacher-style corrections**: red pen for wrong answers, green for correct, and an animated handwritten final grade.
- **Test results**: numbered test history, charts aligned to graph paper, and a per-test review of missed questions.
- **Degree progress**: a term-by-term tracker for the B.S. Software Engineering plan. Click a course's circle to mark it planned, in progress or passed.
- **Settings**: background style (cozy mix, classroom, night study, rainy window, plain desk), background opacity, and background motion.

## Run it

Open `index.html` in a browser, or host the folder as a static site (for example, GitHub Pages).

```
index.html          the whole app (HTML, CSS, JS)
bg/classroom.png    background image for the "classroom" style
docs/               study notes (D335 and C949 competency maps)
tests/              checks run by CI
```

## Checks

```
node tests/check_scripts.mjs   # every inline script parses
node tests/check_sr.mjs         # spaced review schedule
python3 tests/check_bank.py    # D335 and C949 answers and drill solutions are right
node tests/check_aplus.mjs      # A+ decks, plan weeks, topic menus and the interview deck line up
node tests/check_exams.mjs      # weighted baseline and practice exams draw the right mix
```

The coding drills load Pyodide from cdn.jsdelivr.net the first time you run one, so they need an internet connection.

## Data storage

When it runs as a Claude artifact, test history, spaced review and degree progress sync to the artifact's database. Run standalone, the app saves everything in the browser's `localStorage`, so data stays in that browser.
