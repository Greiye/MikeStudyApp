# Mike's Study App

A single-page study app, styled as a hand-made notebook. It covers WGU courses (C955, D335, C949, D427, D280, D326, D279, D479, D286), general knowledge, hands-on circuit and code labs, languages, LLM prompt engineering, and Claude commands.

## Features

- **Study sessions**: pick a class or topic and start a set. Banked courses use a question bank you can edit; C955 generates fresh questions each set.
- **Practice tests**: 15 questions per set by default. C955 focus options cover conditional probability (including Bayes' rule), empirical rule, drawing and sample space, regression and correlation, median and mode, and inequality graphs.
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

- **export** downloads a JSON file with test results, session settings, degree progress, and display preferences.
- **import** loads a backup file. Tests already in this browser are kept, and only new tests are added. Session settings, degree progress, and display preferences from the file replace the current ones. The page reloads when the import finishes.

## Run it

Open `index.html` in a browser, or host the folder as a static site (for example, GitHub Pages).

```
index.html          the whole app (HTML, CSS, JS)
bg/classroom.png    background image for the "classroom" style
tests/              automated checks (question banks, generators, labs, backup, practice mode)
```

## Tests

Requires Node.js 18 or later. No install step is needed.

```bash
npm test
```

The tests load the app's script into a Node VM with a DOM stub. They check that every bank question is well-formed, that generated and bank sets have valid answers, and that practice-missed and backup import behave as expected.

## Adding a lab

A lab question is a bank row with a sixth field naming an entry in `LABS`:

- `kind:'wire'` lists `parts` with positions, a solution `sol`, and a `check`. `labTable(s => s.S1 && s.S2)` tests every switch combination.
- `kind:'wire'` with `gate:1` uses inputs, outputs and gates. `labTruth(s => ({Q: s.A && s.B}))` tests the whole truth table.
- `kind:'meter'` has fixed `wires` (and `art`, the path that draws them), a starting state `start`, optional `fault` resistances and `ask` answers, and a `check` that gets the settings and the reading.
- `kind:'code'` lists inputs `in`, starting code `start`, `sol`, and a `check`. The code runs in a small built-in interpreter that supports variables, `if`/`else`, functions without parameters, `pinMode`, `digitalRead`, `digitalWrite` and `millis`.

`npm test` confirms that each solution passes and each starting point fails.

## Data storage

When it runs as a Claude artifact, test history and degree progress sync to the artifact's database. Run standalone, the app saves everything in the browser's `localStorage`, so data stays in that browser. Use **export** in settings to keep a copy.
