# AI Engineering Lab · Version 2

**Preview mode** · Six weeks · 42 builds · 96 hours

Build a bug triage tool, a receipt service, a retrieval assistant, an evaluation suite and a two-agent dispatcher. Bring them together in a private policy assistant. Learn Python as each feature calls for it.

## Review the course

1. Read the [six-week plan](curriculum/PLAN.md) here on GitHub.
2. For the interactive guide, choose **Code → Download ZIP** on this branch, unzip it and open [curriculum/index.html](curriculum/index.html) in a browser. GitHub’s file viewer shows the source. On a Mac, double-click the local HTML file.
3. Choose **Try a hint** to debug a sample checkout rule, or jump to **Day 19** for citations and **Day 31** for orchestration. **Logbook** shows the weekly badges.

The preview runs locally without an API key. It saves no progress when you refresh. **Save .py** keeps a copy of an exercise. Only enabling tracking or restoring a backup in Logbook starts a tracked session.

## Where the work lives

| Days | Project | Working result |
|---|---|---|
| 1–7 | [Bug triage](projects/01-bug-triage/) | A tested inbox with model-generated summaries and deterministic priorities |
| 8–14 | [Receipt desk](projects/02-receipt-desk/) | A FastAPI review service backed by SQLite |
| 15–21 | [RAG assistant](projects/03-rag-assistant/) | Versioned search with citations and permissions |
| 22–28 | [Evaluations](projects/04-evaluations/) | A reproducible report on quality, latency and cost |
| 29–35 | [Multi-agent system](projects/05-multi-agent/) | Two roles, a bounded controller and a mock approval queue |
| 36–42 | [Capstone](projects/06-capstone/) | A supervised pilot with a release decision and rollback drill |

When ready to start, open [projects](projects/) in VS Code and follow [the project setup](projects/START.md). The numbered folders hold starter code. The shared test runner, synthetic data and container configuration live directly in `projects/`. The guide's **Starter kit** download contains the same starting files.

Each day has a 20-minute first win, a code check, project work and a final verification. Browser checks exercise individual functions. Use your own tests and record evidence for integrations, live API calls and deployments. Model APIs and hosting may incur charges.

## Progress and privacy

The [learning log](progress/learning-log.md) is a blank template for public, sanitized milestones. Browser tracking stays on your device. It never syncs to GitHub automatically. Keep exported backups, personal notes, credentials and real customer data out of this repository. Use only synthetic examples.

The local Python runner uses MicroPython WebAssembly. See **Setup → Local interpreter and licenses** in the guide for third-party notices.
