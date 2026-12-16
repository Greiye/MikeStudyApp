# Mike's Study App

A single-page study app for WGU courses (C955 Applied Probability and Statistics, plus Term 6 practice banks such as D335 Python), styled as a hand-made notebook.

## Features

- **Practice tests**: 15 randomly generated questions per set. Choose a topic focus (mixed, conditional probability, empirical rule, drawing and sample space, regression and correlation, median and mode, inequality graphs). Conditional probability sets include Bayes' rule questions.
- **D335 Python**: 175 practice questions you can filter by WGU competency, by *What prints?* tracing, or by stockroom examples, plus 25 exact-output coding drills that run Python in the browser. See [docs/d335-stage1-map.md](docs/d335-stage1-map.md) for how they map to the competencies and to Stage 1 of the Python learning path.
- **Teacher-style corrections**: red pen for wrong answers, green for correct, and an animated handwritten final grade.
- **Test results**: numbered test history, charts aligned to graph paper, and a per-test review of missed questions.
- **Degree progress**: a term-by-term tracker for the B.S. Software Engineering plan. Click a course's circle to mark it planned, in progress or passed.
- **Settings**: background style (cozy mix, classroom, night study, rainy window, plain desk), background opacity, and background motion.

## Run it

Open `index.html` in a browser, or host the folder as a static site (for example, GitHub Pages).

```
index.html          the whole app (HTML, CSS, JS)
bg/classroom.png    background image for the "classroom" style
docs/               study notes (D335 competency map)
tests/              checks run by CI
```

## Checks

```
node tests/check_scripts.mjs   # every inline script parses
python3 tests/check_d335.py    # D335 answers and drill solutions are right
```

The coding drills load Pyodide from cdn.jsdelivr.net the first time you run one, so they need an internet connection.

## Data storage

When it runs as a Claude artifact, test history and degree progress sync to the artifact's database. Run standalone, the app saves everything in the browser's `localStorage`, so data stays in that browser.
