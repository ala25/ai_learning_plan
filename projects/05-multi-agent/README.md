# OrderOps

A shop needs to investigate missing parcels without issuing accidental refunds. Build a traced dispatcher that proposes one action for human review. All writes stay in the mock queue.

## A shop receives a second delivery complaint

Start with A1 and its missing ETA. Switch to the second shopper and try to retrieve A1. Simulate a crash after a reviewer approves a mock action.

Show the denied lookup, the ordered events and the committed effect count after retry. Compare to the direct lookup baseline.

Use these cases during the scheduled checks. Keep each independent challenge separate.

## Demo sequence

**Day 29 · Build a scoped order lookup**

Show a shopper their own order and demonstrate a denied lookup for another account.

Start in `data/orders.json → 05-multi-agent/tools_lab.py` from projects/.

**Day 30 · Separate agent roles and memory**

Have the checker correct a claim while keeping the next shopper’s session isolated.

Start in `05-multi-agent/agents.py → models.py` from projects/.

**Day 31 · Write the orchestrator yourself**

Trace the dispatcher to a terminal state and compare its transitions with LangGraph.

Start in `05-multi-agent/dispatch.py → tests/test_dispatch.py` from projects/.

**Day 32 · Require a human before any write**

Show that editing the proposed resolution invalidates the previous approval.

Start in `05-multi-agent/dispatch.py → 05-multi-agent/approval.py` from projects/.

**Day 33 · Resume after a crash without duplicates**

Simulate a crash after queuing an action and count the committed effects after retry.

Start in `05-multi-agent/queue_store.py → 05-multi-agent/dispatch.py` from projects/.

**Day 34 · Bound failures and trace every tool**

Trace a transient failure through recovery and show where retries must stop.

Start in `provider.py → tests/test_failures.py` from projects/.

**Day 35 · Audit a dispatcher on a new failure**

Audit a stale lookup and decide whether a second agent earns its extra cost.

Start in `05-multi-agent/dispatch.py → 05-multi-agent/dispatch_report.md` from projects/.

## Independent check

Catch a stale lookup, change a transition and prove a retry cannot duplicate a write.

Keep the command, observed output, help used and one failure. Explain the decision and repeat the core skill on fresh input. See [setup](../START.md).
