# Learning log

## Current checkpoint

**Day 2 · IssuePilot · Course started (Day 1 preview complete)**

The learner completed the Day 1 preview in Antigravity and officially started the course. No tracked course build or XP has been recorded in this log yet (Day 1 preview work is kept separate below). Browser tracking in `curriculum/index.html` is separate and must be enabled in Logbook if desired.

### Completed preview (Day 1 · IssuePilot)

- **Discussion:** Refund window grounding, RAG retrieval with semantic similarity, content-hash reuse during indexing (subject to identical embedding config and query-dependent relevance).
- **Code demonstrated:** Implemented `is_blocker(report)` in [triage.py](../projects/01-bug-triage/triage.py) checking `area == "checkout"` and `impact == "blocked"` while ignoring `text`.
- **Checks run by agent (from `projects/`):**
  - `python3 -B check.py 1` -> `5/5 passed`.
  - `python3 -B 01-bug-triage/triage.py` on a fresh report with non-matching `area` -> `False` (matched learner prediction).
  - `python3 -B 01-bug-triage/triage.py` on B1 with sample headline `"Customer unable to pay in Safari"` -> printed headline and `True` (local simulation, no live API call).
- **Concept check:** Learner identified `"text"` as untrusted user input suited for model summarization; reinforced deterministic Python routing for reproducibility and prompt-injection resistance (B5).
- **Help used:** Guided hints on removing `NotImplementedError`, dict bracket lookup (`item["area"]`), `and` vs `&`, and using a dict literal for B1 rather than Day 2 JSON file loading.
- **Environment note:** Learner switched from VS Code to **Antigravity** (repository root open; run project commands from `projects/`).

### Unverified / open

- Day 2 environment check (`projects/START.md` recommends Python 3.11 or 3.12 and `python3 -m venv .venv` + `source ./activate.sh` from `projects/`; Day 1 check ran on macOS system Python 3.9).
- Day 2 coding and verification: `load_reports(path)` in [triage.py](../projects/01-bug-triage/triage.py) and damaged-line error handling.

### Where to resume

When the learner continues, follow [the coaching guide](../AGENTS.md). Start at Day 2 of Week 1 (IssuePilot), one short task at a time:

1. **First win / implementation** — Open [triage.py](../projects/01-bug-triage/triage.py) at `load_reports(path)` and inspect [bugs.jsonl](../projects/data/bugs.jsonl) (note the intentional blank line on line 3). Build `load_reports(path)` to read the file, skip blank lines, parse each JSON line into a dict, and return the list of five dicts. Wait for the saved attempt, then run `python3 -B check.py 2` from `projects/`.
2. **Damaged-file error handling** — Point the maintainer to the exact line number that failed when loading a damaged copy of the JSONL file.
3. **Verify & setup** — Confirm Python 3.11/3.12 `.venv` setup before Day 3 API work, and record the verified Day 2 build in the table below.

## Verified builds

No builds recorded. Browser tracking is separate from this public summary.

When you begin, copy the row for each verified build. Link to the relevant commit or test and distinguish a local simulation from a live or hosted result. Leave out personal data, credentials and raw model traces.

| Day | Feature | Evidence | Help used | Next step |
|---|---|---|---|---|
| — | — | — | — | — |

For a weekly challenge, keep the original attempt and record an independent retry as a separate entry.
