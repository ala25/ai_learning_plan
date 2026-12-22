# IssuePilot

A maintainer needs to see checkout outages before cosmetic bugs. Build a terminal inbox that shows the model headline beside a priority the maintainer can reproduce.

## A maintainer opens the morning inbox

Compare B2 and B5. Both report a blocked action. B5 also tries to instruct the assistant.

Show which structured fields drive priority and where the generated headline ends. Then replace the provider with a timeout and replay the same inbox.

Use these cases during the scheduled checks. Keep each independent challenge separate.

## Demo sequence

**Day 1 · Triage a bug with AI and Python**

Show the maintainer B1 with a short headline and a separately computed priority.

Start in `data/bugs.jsonl → 01-bug-triage/warmup.py → 01-bug-triage/triage.py` from projects/.

**Day 2 · Turn five reports into an inbox**

Load the five exported issues and point the maintainer to the line that failed in a damaged copy.

Start in `data/bugs.jsonl → 01-bug-triage/triage.py` from projects/.

**Day 3 · Trace your first model API call**

Show how the inbox handles a truncated headline and record the request usage.

Start in `provider.py → data/bugs.jsonl` from projects/.

**Day 4 · Build a typed prompt experiment**

Compare two headline prompts on the same tickets and reject malformed briefs.

Start in `provider.py → models.py` from projects/.

**Day 5 · Catch a fabricated quote**

Show a reviewer which invented excerpt blocked publication.

Start in `01-bug-triage/triage.py → tests/test_triage.py` from projects/.

**Day 6 · Package a reusable bug inbox**

Replay the inbox offline and demonstrate what a maintainer sees during a provider timeout.

Start in `01-bug-triage/triage.py → provider.py` from projects/.

**Day 7 · Route a support ticket from scratch**

Transfer the router to account lockouts and demonstrate all three routes with a decision trace.

Start in `01-bug-triage/support.py → tests/test_support.py` from projects/.

## Independent check

Transfer the logic to account lockouts. Demonstrate three routes, including an unsupported quote.

Keep the command, observed output, help used and one failure. Explain the decision and repeat the core skill on fresh input. See [setup](../START.md).
