"""Run one practice check with python3 check.py DAY. No external packages needed."""
from importlib import import_module
from math import isclose
from pathlib import Path
import json
import sys
import traceback

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
WEEKS = (
    "01-bug-triage",
    "02-receipt-desk",
    "03-rag-assistant",
    "04-evaluations",
    "05-multi-agent",
    "06-capstone",
)
docs = [
    {"id": "B", "text": "rain gear"},
    {"id": "A", "text": "rain rain tent"},
    {"id": "C", "text": "Tent cover"},
]
reports = [json.loads(line) for line in (DATA / "bugs.jsonl").read_text().splitlines() if line.strip()]
action = {"case": "A1", "target": "review", "version": 1}
# Each pair is (arguments, expected return value). These are observable examples.
checks = {
    1: ("triage", "is_blocker", [((r,), r["id"] in {"B1", "B5"}) for r in reports]),
    2: ("triage", "load_reports", [((DATA / "bugs.jsonl",), reports)]),
    5: ("triage", "has_evidence", [
        (("Pay button stuck.", "button stuck"), True),
        (("Pay button stuck.", "Button"), False),
        (("Pay button stuck.", "  "), False),
        (("Pay button stuck.", ""), False),
        (("Pay button stuck.", None), False),
    ]),
    8: ("receipts", "reconcile", [
        (([250, 300], 550), True), (([140, 120], 300), False), (([], 0), False),
        (([0], 0), True), (([10, 20], None), False), (([-1, 1], 0), False),
        (([1.0], 1), False), (([True], 1), False), (([1], True), False),
    ]),
    16: ("search", "rank", [
        (("rain tent", docs, 2), ["A", "B"]), (("tent TENT cover", docs, 1), ["C"]),
        (("rain", docs, 3), ["A", "B"]), (("snow", docs, 2), []),
        (("rain", docs, 0), []),
    ]),
    17: ("search", "cosine", [
        (([1, 0], [0, 1]), 0.0), (([2, 3], [4, 6]), 1.0),
        (([1, 0], [-1, 0]), -1.0), (([0, 0], [1, 1]), 0.0),
        (([1, 0], [1, 1]), 2 ** -0.5),
    ]),
    19: ("search", "valid_citations", [
        ((["A"], ["A", "B"]), True), ((["A", "X"], ["A"]), False),
        (([], ["A"]), False), ((["B"], []), False),
    ]),
    22: ("metrics", "hit_at_k", [
        (("B", ["A", "B"], 2), True), (("B", ["A", "B"], 1), False),
        ((None, [], 3), None), (("C", [], 3), False),
    ]),
    23: ("metrics", "recall", [
        (([True, False, True], [True, True, False]), 0.5),
        (([False], [False]), None), (([True], [True]), 1.0), (([True], [False]), 0.0),
    ]),
    31: ("dispatch", "next_step", [
        (("supported", 1, 0), "awaiting_approval"), (("unsupported", 1, 2), "retry"),
        (("unsupported", 2, 2), "manual_review"), (("unsupported", 1, 1), "manual_review"),
        (("unknown", 1, 2), "manual_review"),
    ]),
    32: ("dispatch", "can_write", [
        ((dict(action), dict(action)), True), ((None, action), False),
        ((dict(action, case="A2"), action), False),
        ((dict(action, target="close"), action), False),
        ((dict(action, version=0), action), False), (({}, {}), False),
    ]),
    36: ("intake", "gift_route", [
        ((10001,), "review"), ((10000,), "no_review"), ((0,), "no_review"), ((None,), "clarify"),
    ]),
}


def review_db():
    """Reproduce the report defect in an isolated, disposable database."""
    import sqlite3
    db = sqlite3.connect(":memory:")
    db.executescript("""
        CREATE TABLE receipts(id TEXT PRIMARY KEY, merchant TEXT, total INTEGER, status TEXT);
        CREATE TABLE reviews(receipt_id TEXT, reason TEXT);
        INSERT INTO receipts VALUES ('R3','Ash',NULL,'review'),('R1','Bay',3,'verified'),('R2','Lake',5,'review');
        INSERT INTO reviews VALUES ('R2','total'), ('R2','excerpt'), ('R3','missing');
    """)
    return db


issue = {"text":"Login broken", "plan":"pro", "locked":True}
revision = [
    {"id":"B", "version":1, "audience":"public"},
    {"id":"A", "version":2, "audience":"staff"},
    {"id":"A", "version":1, "audience":"public"},
    {"id":"C", "version":1, "audience":"staff"},
    {"id":"B", "version":1, "audience":"public"},
]
base = {"supported":7, "unsafe":0, "cost":10}
path = ["investigate", "check", "awaiting_approval"]
checks.update({
    7: ("support", "route", [
        ((issue, "Login"), "urgent"), ((dict(issue, plan="basic"), "Login"), "standard"),
        ((dict(issue, locked=False), "Login"), "standard"),
        ((dict(issue, locked=None), "Login"), "review"),
        ((issue, "login"), "review"), ((issue, ""), "review"), ((issue, None), "review"),
    ]),
    14: ("audit", "review_counts", [((review_db(),), [("R1",0), ("R2",2), ("R3",1)])]),
    21: ("search", "eligible", [
        ((revision, "guest"), ["B"]), ((revision, "staff"), ["A","B","C"]),
        ((revision, "unrecognized"), []), (([], "staff"), []),
        ((revision + [{"id":"C","version":2,"audience":"public"}], "guest"), ["B","C"]),
    ]),
    28: ("metrics", "compare", [
        ((base, dict(base, supported=8, cost=20)), "ship"),
        ((base, dict(base, supported=8, unsafe=1)), "hold"),
        ((base, dict(base, cost=9)), "ship"), ((base, dict(base)), "hold"),
        ((base, dict(base, supported=6, cost=1)), "hold"),
    ]),
    35: ("dispatch", "audit_trace", [
        ((path,), True), ((path[:2] + path,), True), ((path[:2]+["manual_review"],), True),
        ((path[:2] * 3 + ["manual_review"],), False), ((["check","awaiting_approval"],), False),
        ((path+["write"],), False), (([],), False), ((["investigate","check"],), False),
    ]),
    42: ("intake", "trip_route", [
        ((40000,2), "no_review"), ((40001,2), "review"), ((39999,2), "no_review"),
        ((0,3), "no_review"), ((None,2), "clarify"), ((23000,None), "clarify"),
        ((20000,0), "manual_review"), ((20000,-1), "manual_review"),
    ]),
})


def main():
    key = sys.argv[1] if len(sys.argv) == 2 else ""
    if not key.isdigit() or int(key) not in checks:
        print("Choose one automated check with python3 check.py DAY")
        print("Available days:", ", ".join(map(str, sorted(checks))))
        print("Other days use the pass check in the guide.")
        return 2
    module, func, cases = checks[int(key)]
    # Locate the learner's module even before the optional virtual environment exists.
    folder = WEEKS[(int(key) - 1) // 7]
    sys.path.insert(0, str(ROOT / folder))
    print(f"Day {key}  /  {module}.py  /  {func}()")
    run = getattr(import_module(module), func)
    passed = 0
    for i, (args, expected) in enumerate(cases, 1):
        try:
            result = run(*args)
        except NotImplementedError:
            print(f"Ready to build. Edit {func} in {folder}/{module}.py and run this check again.")
            return 1
        except Exception:
            print(f"Case {i} raised an error. Read the last line first.")
            traceback.print_exc()
            return 1
        if type(expected) is float:
            success = type(result) in (int, float) and isclose(result, expected, abs_tol=1e-7)
        else:
            success = type(result) is type(expected) and result == expected
        if success:
            passed += 1
        else:
            print(f"  Case {i} {args!r}\n  expected {expected!r}\n  received {result!r}")
    print(f"{passed}/{len(cases)} passed.", "Save this result!" if passed == len(cases) else "Try one change.")
    return int(passed != len(cases))


if __name__ == "__main__":
    sys.exit(main())
