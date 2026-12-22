# ReceiptFlow

A freelancer wants to review only questionable expenses. Build a local review queue that explains each discrepancy and keeps corrections after a restart.

## A freelancer closes the month

Submit R2 twice, then compare R3 and R4. Restart the service before loading the merchant report.

Trace one request ID through the API and database. Show that missing evidence and a zero expense remain distinguishable after restart.

Use these cases during the scheduled checks. Keep each independent challenge separate.

## Demo sequence

**Day 8 · Catch a receipt discrepancy**

Show the freelancer why R2 needs review using integer cents.

Start in `02-receipt-desk/receipts.py → data/receipts.json` from projects/.

**Day 9 · Extract a receipt without guessing**

Keep the unreadable total on R3 distinct from the genuine zero on R4.

Start in `models.py → 02-receipt-desk/receipts.py` from projects/.

**Day 10 · Join receipts to review reasons**

List every receipt with its review reasons, including receipts without flags.

Start in `storage.py → receipts.sqlite` from projects/.

**Day 11 · Put your Python behind an API**

Trace one submission from HTTP request ID to stored review status.

Start in `api.py → /docs` from projects/.

**Day 12 · Build a visible review queue**

Let the freelancer flag a questionable result and verify the saved feedback.

Start in `static/index.html → api.py` from projects/.

**Day 13 · Test retries and package the API**

Resubmit a receipt and replace the container. Check that one persistent record remains.

Start in `tests/test_api.py → Dockerfile` from projects/.

**Day 14 · Repair an inherited SQL report**

Repair the inherited merchant report and show the reviewer zero, one and multiple reasons.

Start in `02-receipt-desk/audit.py → tests/test_audit.py` from projects/.

## Independent check

Fix an inherited SQL report on a branch. Include receipts with zero, one and many review reasons.

Keep the command, observed output, help used and one failure. Explain the decision and repeat the core skill on fresh input. See [setup](../START.md).
