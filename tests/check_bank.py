"""Checks the practice data blocks embedded in index.html (D335X, C949X).

- every multiple-choice question is well formed and maps to a competency topic
- every "What prints?" answer matches what Python actually prints, and no wrong answer does
- every coding drill's reference solution passes all of its tests, and its starter code does not
- no question stem appears twice in index.html

Run: python3 tests/check_bank.py            (every course block)
     python3 tests/check_bank.py C949       (one course)
stdlib only.
"""
import json, os, re, subprocess, sys, tempfile
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
PY = [sys.executable, "-I"]
# course code -> competency ids, in order
COURSES = {"D335": ["C1", "C2", "C3"], "C949": ["C1", "C2", "C3"]}


def run_py(code, stdin="", files=None, timeout=10):
    with tempfile.TemporaryDirectory() as d:
        for name, body in (files or {}).items():
            p = os.path.join(d, name)
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, "w", newline="", encoding="utf-8") as f:
                f.write(body)
        src = os.path.join(d, "main.py")
        with open(src, "w", encoding="utf-8") as f:
            f.write(code)
        try:
            r = subprocess.run(PY + [src], input=stdin, capture_output=True, text=True, cwd=d, timeout=timeout,
                               env={**os.environ, "PYTHONIOENCODING": "utf-8"})
        except subprocess.TimeoutExpired:
            return "", -1, "timeout"
        return r.stdout, r.returncode, r.stderr


def load(code):
    m = re.search(r"const %sX=(\{.*?\});\n/\*%s-DATA-END\*/" % (code, code), HTML, re.S)
    if not m:
        return None
    return json.loads(m.group(1).replace("<\\/", "</"))


def check(code):
    errors = []
    err = errors.append
    data = load(code)
    if data is None:
        return [f"{code} data block not found in index.html"], ""
    MAP, MC, DRILLS = data["map"], data["mc"], data["drills"]

    # --- competency map
    ids = [c["id"] for c in MAP]
    if ids != COURSES[code]:
        err(f"map ids {ids}")
    topic_obj = {}
    for c in MAP:
        for k in ("short", "comp", "stage1", "topics"):
            if not c.get(k):
                err(f"map {c['id']} missing {k}")
        for t in c["topics"]:
            if t in topic_obj:
                err(f"topic {t} in two competencies")
            topic_obj[t] = c["id"]

    # --- multiple choice
    per_obj = Counter()
    seen = set()
    for i, q in enumerate(MC):
        tag = f"mc[{i}]"
        if not (isinstance(q, list) and len(q) == 5):
            err(f"{tag} not 5 fields")
            continue
        t, s, c, w, e = q
        tag += f" {s[:50]!r}"
        if t not in topic_obj:
            err(f"{tag} topic {t!r} not in map")
        else:
            per_obj[topic_obj[t]] += 1
        if not (isinstance(w, list) and len(w) == 3 and len(set(w)) == 3):
            err(f"{tag} needs 3 distinct wrong answers")
        if c in w:
            err(f"{tag} correct answer also listed as wrong")
        if not e:
            err(f"{tag} no explanation")
        if s in seen:
            err(f"{tag} duplicate stem")
        seen.add(s)
        if s.startswith("What prints?"):
            lines = s.split("\n")[1:]
            if not all(l.startswith("`") and l.endswith("`") for l in lines):
                err(f"{tag} code lines must be in backticks")
                continue
            src = "\n".join(l[1:-1] for l in lines) + "\n"
            out, rc, se = run_py(src)
            got = out.rstrip()  # a choice can't show trailing spaces
            if got != c:
                err(f"{tag} prints {got!r}, answer says {c!r} {se[-200:]}")
            for x in w:
                if x == got:
                    err(f"{tag} wrong answer {x!r} is what actually prints")

    # stems must not clash with other questions in index.html (question ids are a hash of the stem)
    for s in seen:
        if HTML.count(json.dumps(s, ensure_ascii=False)[1:-1].replace("</", "<\\/")) > 1:
            err(f"stem appears more than once in index.html: {s[:60]!r}")

    # --- drills
    for k, n in Counter(d["id"] for d in DRILLS).items():
        if n > 1:
            err(f"drill id {k} repeated")
    drill_obj = Counter()
    for d in DRILLS:
        tag = f"drill {d['id']}"
        for k in ("obj", "topic", "title", "prompt", "hint", "starter", "solution", "tests"):
            if not d.get(k):
                err(f"{tag} missing {k}")
        if d["obj"] not in ids:
            err(f"{tag} obj {d['obj']}")
        if topic_obj.get(d["topic"]) != d["obj"]:
            err(f"{tag} topic {d['topic']} not under {d['obj']}")
        drill_obj[d["obj"]] += 1
        starter_passes = True
        for j, t in enumerate(d["tests"]):
            out, rc, se = run_py(d["solution"], t["input"], d.get("files"))
            if rc != 0 or out != t["expected"]:
                err(f"{tag} test {j}: solution gives {out!r} (rc {rc}), expected {t['expected']!r} {se[-200:]}")
            sout, src_, _ = run_py(d["starter"], t["input"], d.get("files"))
            if src_ != 0 or sout != t["expected"]:
                starter_passes = False
        if starter_passes:
            err(f"{tag} starter code already passes every test")

    summary = (f"{code} multiple choice: {len(MC)}  by competency: {dict(sorted(per_obj.items()))}\n"
               f"{code} drills: {len(DRILLS)} ({sum(len(d['tests']) for d in DRILLS)} tests)  "
               f"by competency: {dict(sorted(drill_obj.items()))}")
    return errors, summary


def main(codes):
    failed = False
    for code in codes:
        if code not in COURSES:
            sys.exit(f"unknown course {code}; known: {', '.join(COURSES)}")
        errors, summary = check(code)
        if summary:
            print(summary)
        if errors:
            failed = True
            print(f"\n{code}: {len(errors)} problem(s):")
            for x in errors:
                print(" -", x)
        else:
            print(f"all {code} checks passed")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1:] or list(COURSES))
