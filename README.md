# AI Engineering Lab · Version 3

**Course active · Day 4 (paused)** · Six weeks · 42 builds · 96 hours

Build five local products, then choose your capstone after Day 35. Learn Python as each feature calls for it. [Verify V2 coverage](CURRICULUM_PARITY.md).

## Current progress

**Day 4 · IssuePilot · Paused** — Day 2 (`load_reports`, `.venv`, commit `ffbd73f`) and Day 3 (`projects/provider.py` offline fallback, truncation handling, and 3 live OpenAI `gpt-4o-mini` calls on B1/B5) are verified on branch `course-work`. Next step: Day 4 (`models.py` and typed prompt experiment). [See the current checkpoint and evidence](progress/learning-log.md#current-checkpoint).

For a coaching session, open the repository root in Antigravity (or VS Code) so the agent can read [AGENTS.md](AGENTS.md) and the shared learning log. Run project commands from `projects/`. When ready to resume, send the agent this message.

> Read AGENTS.md and progress/learning-log.md. Resume at the first unfinished step. I'll write the code. Give me one step and wait.

## Review the course

1. Read the [six-week plan](curriculum/PLAN.md) here on GitHub.
2. For the interactive guide, choose **Code → Download ZIP** on this branch, unzip it and open [curriculum/index.html](curriculum/index.html) in a browser. GitHub’s file viewer shows the source. On a Mac, double-click the local HTML file.
3. Choose **Try a hint** to debug a sample checkout rule, or jump to **Day 19** for citations and **Day 31** for orchestration. **Logbook** shows the weekly badges.

The preview runs locally without an API key. It saves no progress when you refresh. **Save .py** keeps a copy of an exercise. Only enabling tracking or restoring a backup in Logbook starts a tracked session.

## Where the work lives

| Days | Project | Working result |
|---|---|---|
| 1–7 | [IssuePilot](projects/01-bug-triage/) | A tested inbox with model-generated summaries and deterministic priorities |
| 8–14 | [ReceiptFlow](projects/02-receipt-desk/) | A FastAPI review service backed by SQLite |
| 15–21 | [StayWise](projects/03-rag-assistant/) | Versioned search with citations and permissions |
| 22–28 | [AnswerAudit](projects/04-evaluations/) | A reproducible report on quality, latency and cost |
| 29–35 | [OrderOps](projects/05-multi-agent/) | Two roles, a bounded controller and a mock approval queue |
| 36–42 | [Open capstone](projects/06-capstone/) | A supervised pilot with a release decision and rollback drill |

For setup instructions, see [the project guide](projects/START.md). The numbered folders hold starter code. The shared test runner, synthetic data and container configuration live directly in `projects/`. The guide's **Starter kit** download contains the same starting files.

Each day has a 20-minute first win, a code check, project work and a final verification. Browser checks exercise individual functions. Use your own tests and record evidence for integrations, live API calls and deployments. Model APIs and hosting may incur charges.

## Progress and privacy

The [learning log](progress/learning-log.md) is a manually updated public summary for learners and agents. Browser tracking stays on your device. It never syncs to GitHub automatically. Keep exported backups, personal notes, credentials and real customer data out of this repository. Use only synthetic examples.

The local Python runner uses MicroPython WebAssembly. See **Setup → Local interpreter and licenses** in the guide for third-party notices.
