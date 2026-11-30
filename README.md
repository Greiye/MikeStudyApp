# Mike's Study App

A single-page study app for WGU C955 (Applied Probability and Statistics), styled as a hand-made notebook.

## Features

- **Practice tests**: 15 randomly generated questions per set. Choose a topic focus (mixed, conditional probability, empirical rule, drawing and sample space, regression and correlation, median and mode, inequality graphs). Conditional probability sets include Bayes' rule questions.
- **Teacher-style corrections**: red pen for wrong answers, green for correct, and an animated handwritten final grade.
- **Test results**: numbered test history, charts aligned to graph paper, and a per-test review of missed questions.
- **Degree progress**: a term-by-term tracker for the B.S. Software Engineering plan. Click a course's circle to mark it planned, in progress or passed.
- **Settings**: background style (cozy mix, classroom, night study, rainy window, plain desk), background opacity, and background motion.

## Run it

Open `index.html` in a browser, or host the folder as a static site (for example, GitHub Pages).

```
index.html          the whole app (HTML, CSS, JS)
bg/classroom.png    background image for the "classroom" style
```

## Data storage

When it runs as a Claude artifact, test history and degree progress sync to the artifact's database. Run standalone, the app saves everything in the browser's `localStorage`, so data stays in that browser.
