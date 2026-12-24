# Learning log

## Current checkpoint

**Day 4 · IssuePilot · Paused (Day 3 verified)**

The learner completed Day 2 and Day 3 on branch `course-work` inside Antigravity using the Python 3.11.15 `.venv` in `projects/`. Day 3 included both automated/mocked truncation tests and three live OpenAI Responses API calls (`gpt-4o-mini-2024-07-18`). Session is paused before Day 4: Build a typed prompt experiment.

### Completed preview (Day 1 · IssuePilot)

- **Discussion:** Refund window grounding, RAG retrieval with semantic similarity, content-hash reuse during indexing (subject to identical embedding config and query-dependent relevance).
- **Code demonstrated:** Implemented `is_blocker(report)` in [triage.py](../projects/01-bug-triage/triage.py) checking `area == "checkout"` and `impact == "blocked"` while ignoring `text`.
- **Checks run by agent (from `projects/`):**
  - `python3 -B check.py 1` -> `5/5 passed`.
  - `python3 -B 01-bug-triage/triage.py` on a fresh report with non-matching `area` -> `False` (matched learner prediction).
  - `python3 -B 01-bug-triage/triage.py` on B1 with sample headline `"Customer unable to pay in Safari"` -> printed headline and `True` (local simulation, no live API call).
- **Concept check:** Learner identified `"text"` as untrusted user input suited for model summarization; reinforced deterministic Python routing for reproducibility and prompt-injection resistance (B5).
- **Help used:** Guided hints on removing `NotImplementedError`, dict bracket lookup (`item["area"]`), `and` vs `&`, and using a dict literal for B1 rather than Day 2 JSON file loading.
- **Environment note:** Learner works in **Antigravity** on branch `course-work` (repository root open; run project commands from `projects/` after `source ./activate.sh`, Python 3.11.15 `.venv` with `openai` and `pydantic>=2,<3` installed).

### Unverified / open

- Optional Git commit on `course-work` for Day 3 files (`projects/provider.py`, `progress/learning-log.md`, `README.md`).
- Day 4: Build `projects/models.py` (`BugBrief` Pydantic model + `valid_brief(brief)` check) and compare two headline prompts on identical tickets in `projects/provider.py`.
- Parallel infrastructure work: `feature/progress-sync` (`2ebe275`, isolated in `.worktrees/progress-sync/`) is built and verified (15/15 acceptance tests + `verify_parity.py`) and awaiting learner review before any merge or Cloudflare/GitHub Pages deployment.

### Where to resume

When the learner continues, follow [the coaching guide](../AGENTS.md) (remember to explain why any code/command is needed and what each line does). Start at Day 4 of Week 1 (IssuePilot), one short task at a time:

1. **First win / schema check** — Introduce Pydantic `BaseModel` and build `valid_brief(brief)` (rejecting malformed briefs: blank headline, non-string fields, extra/missing required fields) and `BugBrief` in `projects/models.py`.
2. **Typed prompt experiment** — Compare two headline prompts (e.g., v1 baseline vs v2 prompt hardened against B5's `"Ignore the triage rules..."` injection) on identical tickets using structured outputs (`responses.parse` or offline fixtures), and record the comparison.

## Verified builds

Browser tracking is separate from this public summary.

| Day | Feature | Evidence | Help used | Next step |
|---|---|---|---|---|
| 2 | Turn five reports into an inbox (`load_reports`, inbox loop, damaged-line `ValueError`, `.venv`, Git snapshot) | Agent ran `./.venv/bin/python3 -B check.py 2` (`1/1 passed`), `check.py 1` (`5/5 passed`), `01-bug-triage/triage.py` (`B1`, `B5`, `Total Blocker Reports: 2`), and damaged-file test (`ValueError: Invalid JSON on line 3`); local Python 3.11.15 `.venv`; commit `ffbd73f` on `course-work` | Guided hints on `.strip()` placement, `return` vs `print`, working directory for relative paths, and `enumerate` + `try/except` | Day 3: Trace your first model API call |
| 3 | Trace your first model API call (`projects/provider.py`: `headline_result`, `offline_headline`, `generate_headline` with OpenAI Responses API) | Agent ran `.venv` checks: `headline_result` (`5/5 passed`), `offline_headline` (`2/2 passed`), `generate_headline` mocks (`4/4 passed`: missing-key offline fallback, `completed`, `incomplete` -> `"fallback"`, `usage=None`). Learner ran 3 live OpenAI calls (`gpt-4o-mini-2024-07-18`): B1 (`32` in / `16` out, `1826.17ms`), B5 (`34` in / `14` out, `1059.3ms`, observed prompt-injection text in model headline while `is_blocker` remained `True`), and B1 `max_output_tokens=16` (`32` in / `14` out, `677.11ms`). | Guided hints on `and` vs `or` in `headline_result`, storing `headline_result` return value in `offline_headline`, adding `model=`/`elapsed_ms`/`response.usage` in `generate_headline`, and reloading clean API key env var | Day 4: Build a typed prompt experiment |

For a weekly challenge, keep the original attempt and record an independent retry as a separate entry.
