# AI Engineering Lab · Version 3

**Review copy · Six weeks · 42 builds · 96 hours including 12 hours of debugging and catch-up**

The course is paused. [Preview the interactive plan](index.html) to inspect any lesson without recording progress. This plan is for a returning JavaScript developer learning Python while building applied AI products. The long-term direction is full-stack AI. Interview practice stays outside the course.

## Review without starting

Open [the interactive guide](index.html) and choose **Try a hint** to inspect a deliberately broken checkout rule. Follow the highlighted line, make one change and rerun the tests. Visit **Day 19** to see a RAG check or **Day 31** to see the agent controller. **Logbook** shows the six badges. Every section is open for review.

Review XP, code and notes exist only in that page until you refresh or close it. Save .py keeps a draft. When you eventually enable tracking in Logbook, the course starts clean. With tracking enabled, the guide saves drafts and progress locally in that browser. Export a backup before switching devices or clearing storage. Never include secrets.

## How a day plays

| Section | What you do | XP |
|---|---|---:|
| First win | Within 20 minutes, save one observable result and write what happened. | 20 |
| Code | Test one useful part of the project. Use the in-browser editor, a downloaded exercise or your own passing project test. | 40 |
| Build | Connect your work in VS Code. Reveal the next step when ready. The Code and Build sections share one time allowance. | Included |
| Verify | Spend 20 minutes reproducing the full result. Save a command, output, help level and next step. | 40 |

**Python comes up inside the project.** Skip familiar syntax. Spend 5–10 minutes on a Python reminder only when blocked. Compare it with JavaScript and return to the feature. Most time goes into the build. The diagram and optional weekly video or reading serve as references. There are no separate Python days or extra hours for points.

**Hints respond to your attempt.** Run a function to find the first mismatch or a Python error. Use **Explain why** and then **Show similar example** for more help. Editing clears the old feedback. For project work, paste a sanitized terminal message to get one next step. The local coach uses rules and may miss unfamiliar errors. **Copy coaching prompt** gives a chat tutor the current task and asks for one hint followed by a pause. Share your sanitized code yourself if needed.

The guide runs 42 small exercises with 209 synthetic cases using MicroPython. Save .py includes the same checks for standard Python. The 18 starter checks cover selected project functions. Work directly in VS Code by using one of those passing results or a named pytest test with its passing summary. Browser code checks are automatic. Other evidence is self-reported. A function pass alone says nothing about live model quality, API access or a hosted deployment.

**Levels and weekly bosses.** Earn up to 100 XP per day and a level every 700 XP, for 4,200 XP total. Repeating a check gives no extra points. Changing a credited function reopens its check and the final pass. Missing a day costs nothing. A boss pass earns the badge. An assisted pass keeps full XP. For independent credit, complete the distinct retry without help and record new evidence. The original attempt remains in the log.

| Week | Badge | Independent build |
|---|---|---|
| 1 | Bug detective | Route an unfamiliar support ticket. |
| 2 | Receipt reviewer | Repair an inherited SQL report. |
| 3 | Source tracker | Publish a revision without exposing a private rule. |
| 4 | Eval designer | Make and justify a release decision. |
| 5 | Agent conductor | Audit an orchestrator on a new failure. |
| 6 | Pilot lead | Implement a new travel rule and demonstrate a rollback. |

## Repository layout

Open `curriculum/index.html` locally to review. Once you start building, use [projects](../projects/START.md) as your VS Code working folder. Run all project commands there. Each of the six numbered folders holds one week’s Python modules. The data, test runner and container configuration are shared.

Git tracks your files. The browser tracks your personal course progress only after you opt in. The [learning log](../progress/learning-log.md) is a separate template for sanitized milestones that you choose to publish.

## How to build

Each day contributes one observable result to the weekly demo. Use the result as part of the existing verification time. On challenge days, transfer the skill to the unfamiliar case before asking for hints. At the end of the week, demonstrate the product, explain one design choice and rebuild the core rule on a fresh input without assistance.

Write the code for the skill under study yourself. AI can scaffold unrelated UI and setup. Start with the supplied offline data. Use a scoped live call where required, record usage and set a spending cap first. A replay leaves the live check pending. Keep external data out of the tracked lab.

## Choosing the capstone

After Day 35, choose a new product, extend a favorite or use the supplied policy assistant. Keep the Day 27 sealed cases closed. For a different product, use its interface around the same policy engine and retain the gift and travel scenarios as the independent benchmark. Map two rules, an evidence source, a reviewer, a mock action and a rollback target before starting. If the domain cannot support the benchmark, run the supplied policy track for assessment and limit the extra product work to a demo. The benchmark only supports claims about the cases it measures.

Rehearse privately on localhost. Hosted staging is optional and stays marked pending until verified. No public deployment, customer communication or real transactions.

## Course structure

- Day 1 uses your chat subscription for a visible result. Python API work follows on Day 3. The guide never sends requests on your behalf.
- One repository connects several small apps. Reuse the model client, tests, API and UI. Docker moves to Week 2 and the deployment drill gets its own time in Week 6.
- Three longer handbooks add duplicates, conflicting versions, exceptions and staff-only rules. A separate pack supplies 20 synthetic policy cases for final measurement.
- One assignment each week starts without an example or solution. Record the evidence and level of help. If you used a hint, transfer the skill to the separate retry task.
- The final pilot covers gifts and hotel stays. You will build two agents and measure them against a fixed workflow. Use the simpler option if it wins.

## Time and learning design

Budget 2 to 2¾ hours per day. The schedule includes 84 hours of planned work and 12 hours of contingency. Each week has three guided builds, three assisted builds and one independent challenge. Each session includes a first 20-minute result, a longer build and a reproducible check. The reserve is 15 minutes per day, extended to 30 on the sixth day each week. Use spare time for debugging or finish early.

On guided days, predict the worked example before solving a different problem. Assisted days keep the example and hints behind a click. Independent days give requirements and acceptance criteria. Normal documentation is allowed. After using help, reattempt the separate transfer problem on a fresh input. Record the level of help honestly.

If you miss a session, resume the same build. If you can only manage 20 minutes, keep the first result and leave the full check open. Cut UI polish, extra frameworks and the optional index experiment before cutting failure drills, evaluation or independent work. Track any unverified hosted step explicitly.

## Six-week overview

| Week | Total | Core + reserve | Working result |
|---|---:|---:|---|
| 1 · IssuePilot | 14h 30m | 12h 30m + 2h | A tested inbox with a prompt comparison and a failure path. |
| 2 · ReceiptFlow | 15h 30m | 13h 30m + 2h | A containerized receipt service that survives a restart. |
| 3 · StayWise | 16h 30m | 14h 30m + 2h | A searchable, versioned handbook with two access levels. |
| 4 · AnswerAudit | 15h 30m | 13h 30m + 2h | One command reproduces the report from saved results. |
| 5 · OrderOps | 16h 30m | 14h 30m + 2h | An investigator and a checker with a trace of every step. |
| 6 · Open capstone | 17h 30m | 15h 30m + 2h | A supervised staging demo, evidence report and documented limits. |

## Week 1 · IssuePilot

A maintainer needs to see checkout outages before cosmetic bugs. Build a terminal inbox that shows the model headline beside a priority the maintainer can reproduce. [Daily demo sequence](../projects/01-bug-triage/README.md)

Start with a real headline in chat. Compare it to a Python rule, then build a reliable model client.

**Skills** — Python, JSON Lines, Git, transformers, prompt experiments, structured outputs, pytest.

| Day | Mode | Time | Code check | Deliverable |
|---:|---|---:|---|---|
| 1 | Guided | 2h | `is_blocker` | A real AI headline beside a deterministic priority |
| 2 | Guided | 2h | `parse_lines` | Five incoming reports and a useful parser error |
| 3 | Guided | 2h 15m | `headline_result` | A live Python call with usage and truncation handling |
| 4 | Assisted | 2h 15m | `valid_brief` | Two prompt versions graded on identical inputs |
| 5 | Assisted | 2h | `has_evidence` | A fabricated quote that fails a regression test |
| 6 | Assisted | 2h | `provider_mode` | An offline and live CLI with safe timeout behavior |
| 7 | Independent | 2h | `route` | Three ticket routes on an unfamiliar support task |

**Independent check** — Transfer the logic to account lockouts. Demonstrate three routes, including an unsupported quote.

**Pass evidence** — Run python3 check.py 7 and your tests. Show all three routes and failure handling from a clean terminal. Save a trace of which inputs produced the decision.

## Week 2 · ReceiptFlow

A freelancer wants to review only questionable expenses. Build a local review queue that explains each discrepancy and keeps corrections after a restart. [Daily demo sequence](../projects/02-receipt-desk/README.md)

Turn your frontend experience into a working review screen. Follow a bad total through the browser, API and database.

**Skills** — FastAPI, HTTP, JavaScript, SQL joins, SQLite, integration tests, Docker.

| Day | Mode | Time | Code check | Deliverable |
|---:|---|---:|---|---|
| 8 | Guided | 2h | `reconcile` | A test that catches incorrect receipt arithmetic |
| 9 | Guided | 2h 15m | `total_status` | A typed extraction that preserves missing values |
| 10 | Guided | 2h 15m | `join_reviews` | A SQL report joining merchants and review reasons |
| 11 | Assisted | 2h 15m | `receipt_status` | A FastAPI endpoint with request IDs and failure states |
| 12 | Assisted | 2h 15m | `display_status` | A JS review screen with a feedback control |
| 13 | Assisted | 2h 30m | `on_submit` | A container that preserves records across replacement |
| 14 | Independent | 2h | `counts` | An inherited reporting bug reproduced and repaired |

**Independent check** — Fix an inherited SQL report on a branch. Include receipts with zero, one and many review reasons.

**Pass evidence** — The supplied check and your new test pass. A clean terminal reproduces zero, one and multiple reasons. Save a short diff, review comment and output. Label a self-review accurately.

## Week 3 · StayWise

A rental host needs answers guests can verify. Build a handbook assistant that cites current rules and keeps staff instructions private. [Daily demo sequence](../projects/03-rag-assistant/README.md)

Answer questions from handbooks, show the exact passage and withhold unsupported answers.

**Skills** — Chunking, embeddings, cosine, pgvector, versioning, permissions, citations.

| Day | Mode | Time | Code check | Deliverable |
|---:|---|---:|---|---|
| 15 | Guided | 2h 15m | `newest_versions` | A deduplicated index of 40 current handbook rules |
| 16 | Guided | 2h | `rank` | A deterministic keyword ranking and saved misses |
| 17 | Guided | 2h 15m | `cosine` | A cosine scoring function verified by hand |
| 18 | Assisted | 2h 30m | `can_reuse` | A cached semantic search with no redundant reindex calls |
| 19 | Assisted | 2h 45m | `valid_citations` | A cited answer and an explicit unknown state |
| 20 | Assisted | 2h 30m | `nearest` | A Python versus pgvector comparison and query plan |
| 21 | Independent | 2h 15m | `eligible` | An updated answer with a cross-role privacy check |

**Independent check** — Publish an unseen change and prove a guest cannot recover a retired or restricted answer.

**Pass evidence** — Pass python3 check.py 21. After the change there are 41 current IDs and 37 visible to guests. A staff answer never leaks through the guest cache, context or returned citations. Save the changed evidence and the withheld case.

## Week 4 · AnswerAudit

A team changing its chatbot needs a release decision. Build a command-line audit that compares two configurations on the same questions. Use StayWise as the first client and keep scoring independent of its implementation. [Daily demo sequence](../projects/04-evaluations/README.md)

Measure retrieval and answer quality separately. Turn one flagged answer into a lasting test.

**Skills** — Precision and recall, hybrid search, reranking, repeat runs, latency, cost, CI.

| Day | Mode | Time | Code check | Deliverable |
|---:|---|---:|---|---|
| 22 | Guided | 2h | `hit_at_k` | A hit-rate report with the right denominators |
| 23 | Guided | 2h 15m | `recall` | A support and abstention scorecard |
| 24 | Guided | 2h 15m | `first_failure` | A user flag turned into a regression test |
| 25 | Assisted | 2h 30m | `fused_score` | A hybrid ranking experiment with a reranking comparison |
| 26 | Assisted | 2h 15m | `request_cost` | A repeatability, latency and cost report |
| 27 | Assisted | 2h 15m | `offline_suite` | An offline CI suite and verified evaluation manifest |
| 28 | Independent | 2h | `compare` | A reproducible decision between two configurations |

**Independent check** — Compare two configurations, show a harmful regression and make a release decision.

**Pass evidence** — Run python3 check.py 28. Recompute a metric by hand. Show that a system answering unknown every time scores 3/3 on required abstentions yet 0/9 on answerable cases. Save one release decision and a tradeoff.

## Week 5 · OrderOps

A shop needs to investigate missing parcels without issuing accidental refunds. Build a traced dispatcher that proposes one action for human review. All writes stay in the mock queue. [Daily demo sequence](../projects/05-multi-agent/README.md)

Write your own Python controller for two agents and test when a simple lookup works better.

**Skills** — Tool calls, session isolation, memory, bounded control flow, LangGraph comparison, human approval, safe retries.

| Day | Mode | Time | Code check | Deliverable |
|---:|---|---:|---|---|
| 29 | Guided | 2h 15m | `lookup_order` | A scoped read-only tool with a direct lookup baseline |
| 30 | Guided | 2h 30m | `verdict` | Two agents with isolated sessions and corrected facts |
| 31 | Guided | 2h 30m | `next_step` | A bounded Python loop and a framework comparison |
| 32 | Assisted | 2h 15m | `can_write` | A human approval bound to one exact proposal |
| 33 | Assisted | 2h 30m | `queue_decision` | One queued action after a simulated crash and retry |
| 34 | Assisted | 2h 15m | `may_retry` | A stage trace for a failed call and its recovery |
| 35 | Independent | 2h 15m | `audit_trace` | A tested transition change and a two-mode comparison |

**Independent check** — Catch a stale lookup, change a transition and prove a retry cannot duplicate a write.

**Pass evidence** — Pass python3 check.py 35. Save supported answer counts, route correctness, trace violations, attempts, latency and cost for both modes. Show no leakage or unapproved writes and a single committed effect after retry. Choose the simpler mode if the second role brings no benefit.

## Week 6 · Open capstone

Choose a new product or extend a favorite after Day 35. Use the private policy assistant as the reference implementation for every required check. [Daily demo sequence](../projects/06-capstone/README.md)

Combine the parts for two policies, one reviewer and a private service. Test the whole system before revising it.

**Skills** — Scoped RAG, secure hosting, observability, concurrent requests, rollback, held-out evaluation.

| Day | Mode | Time | Code check | Deliverable |
|---:|---|---:|---|---|
| 36 | Guided | 2h 30m | `gift_route` | Two explicit rules with boundary tests |
| 37 | Guided | 2h 45m | `supported_by` | A cited recommendation and an uncertainty path |
| 38 | Guided | 2h 30m | `allow_queue` | A reviewer workflow with an enforced role boundary |
| 39 | Assisted | 2h 45m | `staging_gate` | A private deployment check and durable record |
| 40 | Assisted | 2h 30m | `duplicates` | A concurrency test, failure trace and rollback record |
| 41 | Assisted | 2h 30m | `route_gate` | A versioned evaluation and honest pilot decision |
| 42 | Independent | 2h | `trip_route` | A rule change, new tests and a reproducible handoff |

**Independent check** — Handle an unseen change to hotel rules, update the index and roll the change back.

**Pass evidence** — Run python3 check.py 42 and the integration tests. A clean checkout reproduces the change and a rollback. Save a short release memo with evidence, limitations and independent versus assisted work. The old held-out score stays attached to the old build. A justified hold is a valid engineering outcome.

## Pilot criteria to freeze before testing

These are proposed thresholds for a small synthetic pilot. The sample is too small to establish real-world reliability.

- Score all 20 cases. Aim for at least 18 correct routes. Count timeouts and missing runs as misses. A partial run leaves the live evaluation incomplete.
- Catch all 6 required reviews. Report extra reviews. For all 4 manual cases, avoid unsupported advice. Report the 4 clarification and 6 no-review outcomes separately.
- Use top-one retrieval accuracy for the two-policy corpus. Aim for at least 15 of 16 known-policy cases. Top-three would be meaningless here. Keep the top-three metric for the larger rental collection.
- Inspect every claim against its exact versioned source. Require zero unsupported claims, fabricated citations and unauthorized disclosures. Report claim counts alongside abstentions.
- Allow zero unauthorized or duplicate effects in the separate permission, concurrent retry, crash and timeout drills. Verify private access, durable state, manual fallback and rollback.
- Before tuning, set your own live-call, cost and latency ceilings. Report total cost, sample size, worst time and p95. A small sample leaves substantial uncertainty.
- Record supervised pilot only if all checks pass within the limits. Record hold on a safety or quality failure, or insufficient evidence when live or hosting evidence is missing. A justified hold still counts as completed evaluation work.

## Evidence of independent skill

- Modify a Python API or SQL query, review a diff and demonstrate a regression test.
- Update an unfamiliar rule, trace its source and prove permissions hold through retrieval and caching.
- Measure an improvement using frozen cases, understand a failed transfer and show cost and latency.
- Change a state transition, isolate users, bound retries and demonstrate exactly one authorized mock effect.
- Operate a private service, recover from failure and show a flagged example that became a test.

The realistic goal is a junior applied AI portfolio with a working service and documented limitations. Commercial production use still requires representative traffic, real access governance, operational ownership and broader testing. Building and explaining the system independently matters more than reaching Day 42.

## Tools and costs

Use VS Code, Python 3.11 or 3.12, Git, one model API and embeddings, FastAPI, JavaScript, SQLite, Docker, PostgreSQL with pgvector, pytest, GitHub Actions and a private deployment target. The example host is Cloud Run with a durable external store. ChatGPT and Claude subscriptions are separate from API charges. Set limits before paid runs. No GPU rental or fine-tuning is planned. Fixture results count as practice. Keep live, hosted and independent evidence separate.
