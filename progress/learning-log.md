# Learning log

## Current checkpoint

**Day 1 · Bug triage · Preview paused at the VS Code handoff**

The study discussion is complete. The first coding attempt is pending. No learner test result, completed build or XP has been recorded. Opening the project in VS Code has not yet been confirmed.

### Discussion so far

- A plausible refund window can be wrong when the model has no evidence of the company's policy.
- Retrieve a few relevant passages and include them with the question. Semantic similarity can find related wording.
- The learner proposed saving work during indexing and comparing content hashes to decide when to re-embed. Reuse also depends on keeping the embedding configuration the same. Relevance still depends on the current query.

### Where to resume

When the learner asks to continue, follow [the coaching guide](../AGENTS.md). Skip the completed theory and start with the first unfinished coding step. If an attempt already exists, review it first.

1. **First attempt** — Open [triage.py](../projects/01-bug-triage/triage.py) at `is_blocker(report)`. Use B1 from [the sample reports](../projects/data/bugs.jsonl). Explain why the application applies a consistent priority rule while the model suggests a headline. A blocker requires both `area` equal to `"checkout"` and `impact` equal to `"blocked"`. Ignore the report text. Ask the learner to replace only that function's placeholder with their own boolean rule. **Wait for the saved attempt.**
2. **Check** — After that attempt, run `python3 -B check.py 1` from `projects/`. Use the first mismatch to guide one hint at a time. If needed, walk through the library example in [warmup.py](../projects/01-bug-triage/warmup.py). The starter check prompted for an implementation. All five cases remain open.
3. **Verify** — After the checks pass, try a fresh report with misleading free text. In a separate step, display the computed priority beside the sample chat headline “Customer unable to pay in Safari”. No live API call is required for this preview.

## Verified builds

No builds recorded. Browser tracking is separate from this public summary.

When you begin, copy the row for each verified build. Link to the relevant commit or test and distinguish a local simulation from a live or hosted result. Leave out personal data, credentials and raw model traces.

| Day | Feature | Evidence | Help used | Next step |
|---|---|---|---|---|
| — | — | — | — | — |

For a weekly challenge, keep the original attempt and record an independent retry as a separate entry.
