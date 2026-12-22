# Open capstone

Choose a new product or extend a favorite after Day 35. Use the private policy assistant as the reference implementation for every required check.

## Choosing the capstone

After Day 35, choose a new product, extend a favorite or use the supplied policy assistant. Keep the Day 27 sealed cases closed. For a different product, use its interface around the same policy engine and retain the gift and travel scenarios as the independent benchmark. Map two rules, an evidence source, a reviewer, a mock action and a rollback target before starting. If the domain cannot support the benchmark, run the supplied policy track for assessment and limit the extra product work to a demo. The benchmark only supports claims about the cases it measures.

Rehearse privately on localhost. Hosted staging is optional and stays marked pending until verified. No public deployment, customer communication or real transactions.

## A reviewer needs to withdraw a bad release

Choose the product after Day 35. Name the two rules, allowed reviewer, restricted source and reversible action. Record the last good revision before the drill.

Demonstrate recovery and explain the evidence for the release decision. Keep the Day 41 report separate from the Day 42 change.

Use these cases during the scheduled checks. Keep each independent challenge separate.

## Demo sequence

**Day 36 · Define a two-policy pilot**

Specify two rules for the selected pilot and show the reviewer the boundary cases.

Start in `06-capstone/intake.py → data/development.jsonl` from projects/.

**Day 37 · Combine retrieval and policy checks**

Show a cited recommendation and route an ambiguous request to manual review.

Start in `03-rag-assistant/indexer.py → 06-capstone/intake.py → 03-rag-assistant/rag.py` from projects/.

**Day 38 · Connect the reviewer and private API**

Demonstrate the reviewer screen with an allowed identity and a denied one.

Start in `05-multi-agent/dispatch.py → api.py → static/index.html` from projects/.

**Day 39 · Deploy a private staging revision**

Replace the private staging revision and recover a case under its original identity.

Start in `Dockerfile → private service → smoke report` from projects/.

**Day 40 · Break staging and recover safely**

Reproduce concurrent requests and rehearse manual mode and rollback with a compatible index.

Start in `06-capstone/events.py → 06-capstone/runbook.md` from projects/.

**Day 41 · Run the sealed evaluation**

Give the pilot owner a release decision from the sealed run with explicit evidence gaps.

Start in `data/acceptance/ → 06-capstone/pilot_report.md` from projects/.

**Day 42 · Handle an unseen travel rule change**

Transfer the workflow to an unseen rule and hand off a reproducible change and recovery procedure.

Start in `06-capstone/intake.py → new tests → release memo` from projects/.

## Independent check

Handle an unseen change to hotel rules, update the index and roll the change back.

Keep the command, observed output, help used and one failure. Explain the decision and repeat the core skill on fresh input. See [setup](../START.md).
