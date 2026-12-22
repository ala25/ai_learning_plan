"""Compare the V3 review copy with the pinned V2 commit, offline."""
import ast
import base64
import io
import json
from pathlib import Path
import re
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parent
BASE = "95929a5fa4d4244bb2f26edfdffb93f6cf9c8056"
GUIDE = "curriculum/index.html"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def array(page, name):
    return json.JSONDecoder().raw_decode(page.split(f"const {name}=", 1)[1])[0]


def check(ok, detail):
    if not ok:
        raise SystemExit(f"Parity failure: {detail}")


def main():
    old = git("show", f"{BASE}:{GUIDE}").decode()
    page = (ROOT / GUIDE).read_text()
    for key in ("labs", "sessions", "checks", "focus", "gates"):
        check(array(old, key) == array(page, key), key)
    for prefix in ("const xp=", "const badgeNames=", "const levels="):
        line = next(line for line in old.splitlines() if line.startswith(prefix))
        check(line in page.splitlines(), prefix)
    lessons = array(page, "sessions")
    labs = array(page, "labs")
    goals = array(page, "outcomes")
    check(len(lessons) == len(labs) == len(goals) == 42, "day count")
    check(len(array(page, "checks")) == 18, "starter checks")
    check(sum(d["m"] for d in lessons) == 5760, "minutes")
    check(sum(d["reserve"] for d in lessons) == 720, "reserve")
    check(sum(l["n"] for l in labs) == 209, "practice cases")
    mapping = (ROOT / "CURRICULUM_PARITY.md").read_text()
    plan = (ROOT / "curriculum/PLAN.md").read_text()
    baseline = git("show", BASE + ":curriculum/PLAN.md").decode()
    for line in baseline.splitlines():
        if line.startswith(("**Pass evidence", "**Independent check", "**Skills")) or re.match(r"^\| \d+ \|", line):
            check(line in plan, line)
    files = set(git("ls-tree", "-r", "--name-only", BASE, "projects").decode().splitlines())
    for path in files - {"projects/START.md", "projects/.dockerignore", "projects/.gitignore"}:
        check(git("hash-object", path).strip() == git("rev-parse", f"{BASE}:{path}").strip(), path)
    for i, week in enumerate(array(page, "weeks")):
        check(week[2:] == array(old, "weeks")[i][2:], week[0])
        guide = next(ROOT.glob(f"projects/0{i+1}-*/README.md"))
        files.add(guide.relative_to(ROOT).as_posix())
        brief = guide.read_text()
        check(week[0] in brief and week[0] in plan, week[0])
        for item in array(page, "demos")[i]:
            check(item in brief, item)
    for d, lab, goal in zip(lessons, labs, goals):
        day = d["id"]
        check(len(ast.literal_eval(lab["tests"])) == lab["n"], day)
        row = f"| {day} | {d['title']} | `{lab['sig']}` | {lab['n']} | {d['m']} | {goal} |"
        check(row in mapping, row)
        check(goal in next(ROOT.glob(f"projects/0{d['w']+1}-*/README.md")).read_text(), day)
    payload = page.split("const pkg='data:application/zip;base64,", 1)[1].split("'", 1)[0]
    with zipfile.ZipFile(io.BytesIO(base64.b64decode(payload))) as kit:
        check(set(kit.namelist()) == files, "starter inventory")
        for path in files:
            check(kit.read(path) == (ROOT / path).read_bytes(), path)
    print("V2 parity passed: 42 days, 209 cases, 18 starter checks, 96 hours, six demos and complete starter ZIP.")


if __name__ == "__main__":
    main()
