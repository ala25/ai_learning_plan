# AnswerAudit

A team changing its chatbot needs a release decision. Build a command-line audit that compares two configurations on the same questions. Use StayWise as the first client and keep scoring independent of its implementation.

## A chatbot owner wants to ship a cheaper model

Use two saved runs with the same question IDs. Include the always-decline baseline and replay one user flag.

Hand over one command and a scorecard showing answerable coverage, required abstentions, retrieval misses, latency and cost. Identify the failure that determined the recommendation.

Use these cases during the scheduled checks. Keep each independent challenge separate.

## Demo sequence

**Day 22 · Turn search quality into a score**

Give the chatbot owner a retrieval score with the eligible question count.

Start in `04-evaluations/metrics.py → 04-evaluations/evaluate.py` from projects/.

**Day 23 · Score refusals and supported answers**

Show why a bot that always declines can still fail its users.

Start in `04-evaluations/metrics.py → 04-evaluations/review.csv` from projects/.

**Day 24 · Turn a user flag into a regression**

Replay one flagged answer and isolate the first failing stage before adding a regression test.

Start in `04-evaluations/evaluate.py → tests/test_regression.py` from projects/.

**Day 25 · Compare two retrieval designs fairly**

Compare keyword, semantic and fused rankings on identical queries before testing reranking.

Start in `04-evaluations/evaluate.py → 04-evaluations/comparison.csv` from projects/.

**Day 26 · Put a price and a clock on quality**

Show the owner how much response time, cost and answers vary across repeated runs.

Start in `04-evaluations/evaluate.py → runs/` from projects/.

**Day 27 · Run CI and freeze the final cases**

Reproduce the offline audit in CI and freeze the separate pilot evaluation manifest.

Start in `tests/ → ../.github/workflows/tests.yml` from projects/.

**Day 28 · Make a release decision from evidence**

Recommend a configuration and show a harmful regression hidden by the aggregate score.

Start in `04-evaluations/metrics.py → 04-evaluations/evaluate.py → 04-evaluations/report.md` from projects/.

## Independent check

Compare two configurations, show a harmful regression and make a release decision.

Keep the command, observed output, help used and one failure. Explain the decision and repeat the core skill on fresh input. See [setup](../START.md).
