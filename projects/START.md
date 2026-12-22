# AI Engineering Lab • Version 3 starter

Use this folder for the Version 3 course only. During review, the **Plan** tab in the HTML guide shows all six weeks. No setup is required to read it.

## When you begin later

Open `projects/` in VS Code. If you downloaded the standalone starter, open the extracted folder containing `check.py`. Use that same folder as your working directory for every week. In Terminal → New Terminal, type `python3 --version`. Use Python 3.11 or 3.12. The guide’s Setup tab covers the Mac steps.

The six numbered directories contain your Python modules. Share `data/`, `tests/`, `api.py`, `provider.py`, `models.py`, `storage.py` and `static/` across projects as you create them. Configure GitHub Actions in the repository root and set the workflow’s working directory to `projects`.

On Day 1, run `git status` to confirm you are in the existing checkout. If you used GitHub’s ZIP download, it has no Git history. Use a clone when you want to commit work. Avoid initializing a second repository inside `projects/`.

On Day 2, run `python3 -m venv .venv` once. In each terminal, run `source ./activate.sh` from this folder to activate the environment and add the six module folders to the Python search path. For example, tests can import `triage` directly. The Dockerfile uses the corresponding paths inside the image.

- Day 1 uses your existing chat subscription for one synthetic report. The browser guide itself makes no remote calls. `python3 01-bug-triage/warmup.py` runs a separate example. `python3 check.py 1` should initially prompt you to edit `01-bug-triage/triage.py`.
- `python3 check.py` lists all 18 checks. They exercise selected functions, including the six independent builds. Day 14 contains a real logic bug and is supposed to fail. The other 17 start as empty functions. The guide describes the integration work that the checker cannot verify.
- Keep your function signatures. Create additional files as the weekly work requires. Use a main guard to prevent a provider call on import. Use synthetic examples only and keep secrets out of logs and Git. Place local run output in `runs/`.
- Keep the six mini-apps in the same repository. Attach separate FastAPI routes to the same app and reuse the test client. Expose only the intended pilot routes in staging. Keep session-scoped state separate for each user.

### Two ways to check your code

- **Work directly in VS Code.** In the guide, open Code → Already built this in VS Code? For a starter check, paste its Day header and passing final line. For your own pytest test, enter its name and paste the passing summary. This is self-reported. Keep the real tests with your project.
- **Work in the guide.** Write a small function, run its examples and ask for a hint when needed. Save .py downloads a practice file with tests that also run under standard Python. Copy only your own relevant code into the project. The download includes a separate test harness. Days 2 and 14 use small reference functions in the browser. The full project still needs file loading and real SQL respectively.

Use the guide’s error panel with a short sanitized message. It never reads your terminal automatically. To use chat, copy the coaching prompt and share one attempt at a time. Keep keys, private data and real customer records out of the guide, chat and backups.

## File contracts as you reach each week

**Week 1.** Read `data/bugs.jsonl` as JSON Lines. One blank line is intentional. The five reports have id, area, impact and text. Keep provider calls separate from the functions in triage.py and support.py.

**Week 2.** The storage contract for Day 14 is `receipts(id TEXT PRIMARY KEY, merchant TEXT, total INTEGER, status TEXT)` and `reviews(receipt_id TEXT, reason TEXT)`. A total is nullable USD cents. Receipts can have multiple review reasons. Add extra columns for your input digest if needed. Use a DATA_DIR setting with a sensible local default. The Dockerfile assumes api.py exports app and requirements.txt includes the runtime packages. Never bundle your database or credentials.

**Week 3.** The ten records in `data/rentals.json` start as version 1, public. In `data/handbooks/` every second-level Markdown heading identifies a new record. The format is `## ID | vINTEGER | public` or `## ID | vINTEGER | staff`. Keep the body together with its heading. Use a plain integer for the stored version. Keep provenance when collapsing identical duplicate records. Stop on conflicting bodies under the same ID and version. The record key includes the collection. `data/revision.md` belongs only to Day 21. The question file contains reference labels usable by the evaluator only.

**Week 4.** `data/flags.jsonl` contains fictional user reports for replay. Keep labeled data apart from the runtime. Before tuning the final project check the manifest from this folder with `shasum -a 256 -c data/acceptance/SHA256SUMS`. Avoid reading the acceptance examples until Day 41. The checksum detects modifications, not access. If the cases influenced your design, treat them as development data and set aside fresh ones.

**Week 5.** Use `data/orders.json`. Every order has an ID, status, optional ETA and an untrusted note. For the local mock, assign order A1 to user one and A2 to user two. Give a separate test identity access to A3 and A4. Do not let a model or submitted JSON grant access.

**Week 6.** Use only `data/policies.json` and `data/development.jsonl` to tune the pilot. Limit requests to one stated USD fact, one policy and one night in the original pilot. Whole dollar notation and USD with two decimals are valid. Unsupported scopes and ambiguous prices go to manual review. On Day 41, run an external scorer from this folder. Feed only each query to the app. Save predictions by request ID, then join the labels on ID. Keep acceptance files outside the Docker image. Retain the original report and checksums before Day 42’s revision.

## Evidence to keep

For each build, save the command, one result, one surprising failure and the smallest next action. For live runs include the case ID, role, source version, model, prompt version, sanitized outcome, elapsed time, usage and estimated cost. For replays label the original run and simulator. Never put customer data in this lab.

## How to build

Each day contributes one observable result to the weekly demo. Use the result as part of the existing verification time. On challenge days, transfer the skill to the unfamiliar case before asking for hints. At the end of the week, demonstrate the product, explain one design choice and rebuild the core rule on a fresh input without assistance.

Write the code for the skill under study yourself. AI can scaffold unrelated UI and setup. Start with the supplied offline data. Use a scoped live call where required, record usage and set a spending cap first. A replay leaves the live check pending. Keep external data out of the tracked lab.

## Choosing the capstone

After Day 35, choose a new product, extend a favorite or use the supplied policy assistant. Keep the Day 27 sealed cases closed. For a different product, use its interface around the same policy engine and retain the gift and travel scenarios as the independent benchmark. Map two rules, an evidence source, a reviewer, a mock action and a rollback target before starting. If the domain cannot support the benchmark, run the supplied policy track for assessment and limit the extra product work to a demo. The benchmark only supports claims about the cases it measures.

Rehearse privately on localhost. Hosted staging is optional and stays marked pending until verified. No public deployment, customer communication or real transactions.

- [IssuePilot](01-bug-triage/README.md)
- [ReceiptFlow](02-receipt-desk/README.md)
- [StayWise](03-rag-assistant/README.md)
- [AnswerAudit](04-evaluations/README.md)
- [OrderOps](05-multi-agent/README.md)
- [Open capstone](06-capstone/README.md)
