# D335 practice sets mapped to Stage 1

How the D335 (Introduction to Programming in Python) practice in this app lines up with WGU's course competencies and with Stage 1 of the *Python Learning Path — Stockroom Inspector* plan (Python fundamentals and file automation).

Competency text is from WGU's B.S. Software Engineering program guide. WGU may list this course under a newer code or title (some third-party listings show "E010 Foundations of Programming (Python)"); check the current course page or with your mentor before the attempt.

| WGU competency | Stage 1 skills | App topics | New questions | Drills |
|---|---|---|---|---|
| **C1** The learner creates Python scripts with basic programming concepts. | Variables, data types and strings; lists and dictionaries for part numbers, RMA IDs and inspection statuses. | Data types, Operators, Boolean logic, Strings, Formatting, Output, Exact output, Input, Input/output, Lists, Dictionaries, Tuples & sets | 93 (+33 existing) | 11 |
| **C2** The learner creates control flow with functions and loops. | Conditionals (if/else), for and while loops, and functions. | Branching, Loops, Functions | 37 (+10 existing) | 9 |
| **C3** The learner implements code with packages, modules, and libraries. | Reading and writing CSV files, try/except, and folders with os and pathlib. The RMA photo renamer project lives here. | Modules, Files, os & pathlib, Exceptions | 45 (+7 existing) | 9 |

Totals: 175 new multiple-choice questions (191 in the D335 bank now) and 29 coding drills with 62 tests. *Practice exam* in the topic menu draws 30 across all three competencies (C1 12, C2 10, C3 8) with a score per competency.

## How to use it

- **Topic menu** (bar at the top, D335 selected): *Mixed*, one of the three competencies, *What prints?* (exact-output tracing, like the OA), or *Stockroom examples* (questions written around parts, bins, RMAs and inspection photos).
- **Coding drills** (below the question set, or *D335 coding drills* in the menu): write the script, press *run & check*. Python runs in the browser (Pyodide), the sample test and hidden tests are compared character for character, and a failed test shows expected vs your output with trailing spaces (·) and line breaks (↵) marked. Ctrl/Cmd+Enter runs; Tab inserts 4 spaces. Code and passes are saved in this browser.
- The drills build toward the Stage 1 practice project: `photo-name` and `make-name-fn` build the file name, `audit-dates` uses `datetime`, `csv-receiving` / `csv-filter` read CSV, and `photo-renamer` is a dry run of the RMA photo renamer.

## Drills

| Competency | Drill | Topic |
|---|---|---|
| C1 | Bin label (`bin-label`) | Formatting |
| C1 | Shipment weight (`total-weight`) | Data types |
| C1 | Full boxes and leftovers (`boxes-leftover`) | Operators |
| C1 | Clean up an RMA tag (`clean-rma`) | Strings |
| C1 | Inspection photo file name (`photo-name`) | Strings |
| C1 | Count inspection results (`status-count`) | Lists |
| C1 | Bin lookup (`bin-lookup`) | Dictionaries |
| C1 | Totals by part (`part-totals`) | Dictionaries |
| C1 | Unique parts on a pick list (`unique-parts`) | Tuples & sets |
| C1 | Storage check (`storage-ok`) | Boolean logic |
| C1 | Pick list table (`pick-table`) | Exact output |
| C2 | Shelf life check (`shelf-life`) | Branching |
| C2 | Receiving decision (`accept-reject`) | Branching |
| C2 | Reorder report (`reorder`) | Loops |
| C2 | Count until -1 (`sentinel-total`) | Loops |
| C2 | Incident tally chart (`tally-chart`) | Loops |
| C2 | Function: make_name (`make-name-fn`) | Functions |
| C2 | Function: inspection yield (`yield-fn`) | Functions |
| C2 | Function with a default (`default-bin`) | Functions |
| C2 | Readings until blank (`min-max-avg`) | Loops |
| C3 | Boxes needed (`ceil-boxes`) | Modules |
| C3 | Next audit date (`audit-dates`) | Modules |
| C3 | Read the receiving log (`csv-receiving`) | Files |
| C3 | Write a hold list CSV (`csv-filter`) | Files |
| C3 | Photo renamer, dry run (`photo-renamer`) | os & pathlib |
| C3 | Pick apart a path (`path-parts`) | os & pathlib |
| C3 | Skip bad quantities (`safe-qty`) | Exceptions |
| C3 | Count lines, or report a missing file (`missing-file`) | Exceptions |
| C3 | Retry until a valid quantity (`retry-qty`) | Exceptions |

## Checks

`python3 tests/check_bank.py D335` runs every *What prints?* question and every drill solution against its tests (CI runs it on each pull request).
