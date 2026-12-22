# Curriculum parity · V2 to V3

Baseline `95929a5fa4d4244bb2f26edfdffb93f6cf9c8056` on curriculum-v2-review. Run `python3 verify_parity.py` from the repository root with the baseline in Git history. The check compares lesson content, practice inputs and expected answers, starter modules, data object IDs, weekly criteria and the downloadable kit. It does not score learner work.

The original lesson titles below identify the V2 objectives. Each check retains its signature, cases, hints, verification and separate retry. The product result uses the existing time allowance. The six independent checks still require fresh evidence.


## What to verify before starting

Run the comparison on the clean review branch. Once you edit the starter functions, the file comparison will flag your work as a change. Use a clean checkout for later comparisons.

- The guide retains the 20 / 40 / 40 XP split, six badges and 4,200 available points. Each week keeps three guided sessions, three assisted sessions and one independent challenge.
- The [plan](curriculum/PLAN.md) lists required pass evidence below each week. The original 84 working hours and 12 reserve hours include demo time.
- In the guide, open Plan and expand a demo. Inspect Days 1, 19 and 31, then verify that an assisted challenge still offers an independent retry. Preview work disappears on refresh.
- V3 uses separate browser storage. To carry over tracked work, export from V2 and import through the V3 Logbook. Import replaces V3 progress after confirmation. The repository checkpoint remains paused.
- Day 35 opens the capstone choice. The policy benchmark, restricted cases and original release criteria remain required. Local staging does not establish hosted readiness.

## Week 1 · Bug triage → [IssuePilot](projects/01-bug-triage/README.md)

Python, JSON Lines, Git, transformers, prompt experiments, structured outputs, pytest

| Day | V2 lesson | Check | Cases | Minutes incl. reserve | V3 evidence |
|---:|---|---|---:|---:|---|
| 1 | Triage a bug with AI and Python | `is_blocker(report)` | 5 | 120 | Show the maintainer B1 with a short headline and a separately computed priority. |
| 2 | Turn five reports into an inbox | `parse_lines(lines)` | 4 | 120 | Load the five exported issues and point the maintainer to the line that failed in a damaged copy. |
| 3 | Trace your first model API call | `headline_result(status, text)` | 5 | 135 | Show how the inbox handles a truncated headline and record the request usage. |
| 4 | Build a typed prompt experiment | `valid_brief(brief)` | 6 | 135 | Compare two headline prompts on the same tickets and reject malformed briefs. |
| 5 | Catch a fabricated quote | `has_evidence(text, quote)` | 5 | 120 | Show a reviewer which invented excerpt blocked publication. |
| 6 | Package a reusable bug inbox | `provider_mode(live, offline)` | 4 | 120 | Replay the inbox offline and demonstrate what a maintainer sees during a provider timeout. |
| 7 | Route a support ticket from scratch | `route(issue, quote)` | 8 | 120 | Transfer the router to account lockouts and demonstrate all three routes with a decision trace. |

**Independent check** — Transfer the logic to account lockouts. Demonstrate three routes, including an unsupported quote.

## Week 2 · Receipt desk → [ReceiptFlow](projects/02-receipt-desk/README.md)

FastAPI, HTTP, JavaScript, SQL joins, SQLite, integration tests, Docker

| Day | V2 lesson | Check | Cases | Minutes incl. reserve | V3 evidence |
|---:|---|---|---:|---:|---|
| 8 | Catch a receipt discrepancy | `reconcile(items, total)` | 9 | 120 | Show the freelancer why R2 needs review using integer cents. |
| 9 | Extract a receipt without guessing | `total_status(stated, calculated)` | 4 | 135 | Keep the unreadable total on R3 distinct from the genuine zero on R4. |
| 10 | Join receipts to review reasons | `join_reviews(merchants, reviews)` | 4 | 135 | List every receipt with its review reasons, including receipts without flags. |
| 11 | Put your Python behind an API | `receipt_status(valid, found)` | 4 | 135 | Trace one submission from HTTP request ID to stored review status. |
| 12 | Build a visible review queue | `display_status(http_status, body)` | 5 | 135 | Let the freelancer flag a questionable result and verify the saved feedback. |
| 13 | Test retries and package the API | `on_submit(stored, incoming)` | 3 | 150 | Resubmit a receipt and replace the container. Check that one persistent record remains. |
| 14 | Repair an inherited SQL report | `counts(ids, reviewed)` | 4 | 120 | Repair the inherited merchant report and show the reviewer zero, one and multiple reasons. |

**Independent check** — Fix an inherited SQL report on a branch. Include receipts with zero, one and many review reasons.

## Week 3 · Rental help desk → [StayWise](projects/03-rag-assistant/README.md)

Chunking, embeddings, cosine, pgvector, versioning, permissions, citations

| Day | V2 lesson | Check | Cases | Minutes incl. reserve | V3 evidence |
|---:|---|---|---:|---:|---|
| 15 | Ingest a messy handbook | `newest_versions(rows)` | 4 | 135 | Give the host an inventory of 40 current rules with traceable sources. |
| 16 | Build search before adding a model | `rank(query, docs, k)` | 5 | 120 | Save a guest question that keyword search misses as a baseline. |
| 17 | Measure meaning with vectors | `cosine(a, b)` | 5 | 135 | Explain one ranking to the host with a hand-checked similarity score. |
| 18 | Embed and cache forty current rules | `can_reuse(cached, current)` | 7 | 150 | Repeat ingestion and show which unchanged passages avoided another embedding call. |
| 19 | Answer with a traceable citation | `valid_citations(cited, supplied)` | 4 | 165 | Demonstrate one guest answer with an exact passage and one question the assistant leaves unanswered. |
| 20 | Compare pgvector with exact search | `nearest(rows, allowed, k)` | 4 | 150 | Compare the database and Python rankings for one guest query and inspect the query plan. |
| 21 | Release a handbook update | `eligible(rows, role)` | 5 | 135 | Release the revision and prove a guest cannot recover a restricted answer after a staff lookup. |

**Independent check** — Publish an unseen change and prove a guest cannot recover a retired or restricted answer.

## Week 4 · Evaluation kit → [AnswerAudit](projects/04-evaluations/README.md)

Precision and recall, hybrid search, reranking, repeat runs, latency, cost, CI

| Day | V2 lesson | Check | Cases | Minutes incl. reserve | V3 evidence |
|---:|---|---|---:|---:|---|
| 22 | Turn search quality into a score | `hit_at_k(expected, ranked, k)` | 4 | 120 | Give the chatbot owner a retrieval score with the eligible question count. |
| 23 | Score refusals and supported answers | `recall(required, predicted)` | 4 | 135 | Show why a bot that always declines can still fail its users. |
| 24 | Turn a user flag into a regression | `first_failure(found, grounded, valid)` | 4 | 135 | Replay one flagged answer and isolate the first failing stage before adding a regression test. |
| 25 | Compare two retrieval designs fairly | `fused_score(doc, rankings)` | 4 | 150 | Compare keyword, semantic and fused rankings on identical queries before testing reranking. |
| 26 | Put a price and a clock on quality | `request_cost(inputs, outputs, in_rate, out_rate)` | 5 | 135 | Show the owner how much response time, cost and answers vary across repeated runs. |
| 27 | Run CI and freeze the final cases | `offline_suite(names)` | 4 | 135 | Reproduce the offline audit in CI and freeze the separate pilot evaluation manifest. |
| 28 | Make a release decision from evidence | `compare(baseline, candidate)` | 5 | 120 | Recommend a configuration and show a harmful regression hidden by the aggregate score. |

**Independent check** — Compare two configurations, show a harmful regression and make a release decision.

## Week 5 · Order dispatch → [OrderOps](projects/05-multi-agent/README.md)

Tool calls, session isolation, memory, bounded control flow, LangGraph comparison, human approval, safe retries

| Day | V2 lesson | Check | Cases | Minutes incl. reserve | V3 evidence |
|---:|---|---|---:|---:|---|
| 29 | Build a scoped order lookup | `lookup_order(orders, requested, authorized)` | 4 | 135 | Show a shopper their own order and demonstrate a denied lookup for another account. |
| 30 | Separate agent roles and memory | `verdict(proposal, evidence)` | 4 | 150 | Have the checker correct a claim while keeping the next shopper’s session isolated. |
| 31 | Write the orchestrator yourself | `next_step(verdict, attempts, remaining)` | 5 | 150 | Trace the dispatcher to a terminal state and compare its transitions with LangGraph. |
| 32 | Require a human before any write | `can_write(approved, action)` | 6 | 135 | Show that editing the proposed resolution invalidates the previous approval. |
| 33 | Resume after a crash without duplicates | `queue_decision(stored, operation_id, digest)` | 4 | 150 | Simulate a crash after queuing an action and count the committed effects after retry. |
| 34 | Bound failures and trace every tool | `may_retry(error, attempt, calls_left, seconds, wait)` | 6 | 135 | Trace a transient failure through recovery and show where retries must stop. |
| 35 | Audit a dispatcher on a new failure | `audit_trace(events)` | 8 | 135 | Audit a stale lookup and decide whether a second agent earns its extra cost. |

**Independent check** — Catch a stale lookup, change a transition and prove a retry cannot duplicate a write.

## Week 6 · Policy assistant → [Open capstone](projects/06-capstone/README.md)

Scoped RAG, secure hosting, observability, concurrent requests, rollback, held-out evaluation

| Day | V2 lesson | Check | Cases | Minutes incl. reserve | V3 evidence |
|---:|---|---|---:|---:|---|
| 36 | Define a two-policy pilot | `gift_route(cents)` | 4 | 150 | Specify two rules for the selected pilot and show the reviewer the boundary cases. |
| 37 | Combine retrieval and policy checks | `supported_by(policy_id, quote, passage)` | 6 | 165 | Show a cited recommendation and route an ambiguous request to manual review. |
| 38 | Connect the reviewer and private API | `allow_queue(route, reviewer, approved, current)` | 5 | 150 | Demonstrate the reviewer screen with an allowed identity and a denied one. |
| 39 | Deploy a private staging revision | `staging_gate(results)` | 6 | 165 | Replace the private staging revision and recover a case under its original identity. |
| 40 | Break staging and recover safely | `duplicates(events)` | 4 | 150 | Reproduce concurrent requests and rehearse manual mode and rollback with a compatible index. |
| 41 | Run the sealed evaluation | `route_gate(scored, correct, caught)` | 5 | 150 | Give the pilot owner a release decision from the sealed run with explicit evidence gaps. |
| 42 | Handle an unseen travel rule change | `trip_route(total_cents, nights)` | 8 | 120 | Transfer the workflow to an unseen rule and hand off a reproducible change and recovery procedure. |

**Independent check** — Handle an unseen change to hotel rules, update the index and roll the change back.
