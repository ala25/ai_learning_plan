// Authoritative V3 curriculum metadata (mirrors curriculum/index.html without altering it)

export const CURRICULUM_VERSION = "v3";
export const MAX_XP = 4200;
export const TOTAL_DAYS = 42;
export const XP_PER_LEVEL = 700;

export const WEEKS = [
  "IssuePilot",
  "ReceiptFlow",
  "StayWise",
  "AnswerAudit",
  "OrderOps",
  "Open capstone",
];

export const BADGE_NAMES = [
  "Bug detective",
  "Receipt reviewer",
  "Source tracker",
  "Eval designer",
  "Agent conductor",
  "Pilot lead",
];

export const LEVEL_TITLES = [
  "Apprentice",
  "Builder",
  "Integrator",
  "Retriever",
  "Evaluator",
  "Orchestrator",
  "Lab graduate",
];

export const HELP_LABELS = [
  "Unrecorded",
  "Independent (documentation only)",
  "Assisted (example or hint)",
  "Guided (worked through together)",
];

export const STAGE_NAMES = ["first_win", "code", "build", "verify"];

export const SESSIONS = [
  { id: 1, week: 1, title: "Triage a bug with AI and Python", mode: "Guided", file: "data/bugs.jsonl -> 01-bug-triage/warmup.py -> 01-bug-triage/triage.py" },
  { id: 2, week: 1, title: "Turn five reports into an inbox", mode: "Guided", file: "data/bugs.jsonl -> 01-bug-triage/triage.py" },
  { id: 3, week: 1, title: "Trace your first model API call", mode: "Guided", file: "provider.py -> data/bugs.jsonl" },
  { id: 4, week: 1, title: "Build a typed prompt experiment", mode: "Assisted", file: "provider.py -> models.py" },
  { id: 5, week: 1, title: "Catch a fabricated quote", mode: "Assisted", file: "01-bug-triage/triage.py -> tests/test_triage.py" },
  { id: 6, week: 1, title: "Package a reusable bug inbox", mode: "Assisted", file: "01-bug-triage/triage.py -> provider.py" },
  { id: 7, week: 1, title: "Route a support ticket from scratch", mode: "Independent", file: "01-bug-triage/support.py -> tests/test_support.py" },
  { id: 8, week: 2, title: "Catch a receipt discrepancy", mode: "Guided", file: "02-receipt-desk/receipts.py -> data/receipts.json" },
  { id: 9, week: 2, title: "Extract a receipt without guessing", mode: "Guided", file: "models.py -> 02-receipt-desk/receipts.py" },
  { id: 10, week: 2, title: "Join receipts to review reasons", mode: "Guided", file: "storage.py -> receipts.sqlite" },
  { id: 11, week: 2, title: "Put your Python behind an API", mode: "Assisted", file: "api.py -> /docs" },
  { id: 12, week: 2, title: "Build a visible review queue", mode: "Assisted", file: "static/index.html -> api.py" },
  { id: 13, week: 2, title: "Test retries and package the API", mode: "Assisted", file: "tests/test_api.py -> Dockerfile" },
  { id: 14, week: 2, title: "Repair an inherited SQL report", mode: "Independent", file: "02-receipt-desk/audit.py -> tests/test_audit.py" },
  { id: 15, week: 3, title: "Ingest a messy handbook", mode: "Guided", file: "data/handbooks/ -> 03-rag-assistant/indexer.py" },
  { id: 16, week: 3, title: "Build search before adding a model", mode: "Guided", file: "03-rag-assistant/search.py -> data/questions.jsonl" },
  { id: 17, week: 3, title: "Measure meaning with vectors", mode: "Guided", file: "03-rag-assistant/search.py -> 03-rag-assistant/scratch.py" },
  { id: 18, week: 3, title: "Embed and cache forty current rules", mode: "Assisted", file: "03-rag-assistant/indexer.py -> 03-rag-assistant/search.py" },
  { id: 19, week: 3, title: "Answer with a traceable citation", mode: "Assisted", file: "03-rag-assistant/rag.py -> 03-rag-assistant/search.py" },
  { id: 20, week: 3, title: "Compare pgvector with exact search", mode: "Assisted", file: "storage.py -> 03-rag-assistant/pg_search.py" },
  { id: 21, week: 3, title: "Release a handbook update", mode: "Independent", file: "data/revision.md -> 03-rag-assistant/search.py -> /ask" },
  { id: 22, week: 4, title: "Turn search quality into a score", mode: "Guided", file: "04-evaluations/metrics.py -> 04-evaluations/evaluate.py" },
  { id: 23, week: 4, title: "Score refusals and supported answers", mode: "Guided", file: "04-evaluations/metrics.py -> 04-evaluations/review.csv" },
  { id: 24, week: 4, title: "Turn a user flag into a regression", mode: "Guided", file: "04-evaluations/evaluate.py -> tests/test_regression.py" },
  { id: 25, week: 4, title: "Compare two retrieval designs fairly", mode: "Assisted", file: "04-evaluations/evaluate.py -> 04-evaluations/comparison.csv" },
  { id: 26, week: 4, title: "Put a price and a clock on quality", mode: "Assisted", file: "04-evaluations/evaluate.py -> runs/" },
  { id: 27, week: 4, title: "Run CI and freeze the final cases", mode: "Assisted", file: "tests/ -> ../.github/workflows/tests.yml" },
  { id: 28, week: 4, title: "Make a release decision from evidence", mode: "Independent", file: "04-evaluations/metrics.py -> 04-evaluations/evaluate.py -> 04-evaluations/report.md" },
  { id: 29, week: 5, title: "Build a scoped order lookup", mode: "Guided", file: "data/orders.json -> 05-multi-agent/tools_lab.py" },
  { id: 30, week: 5, title: "Separate agent roles and memory", mode: "Guided", file: "05-multi-agent/agents.py -> models.py" },
  { id: 31, week: 5, title: "Write the orchestrator yourself", mode: "Guided", file: "05-multi-agent/dispatch.py -> tests/test_dispatch.py" },
  { id: 32, week: 5, title: "Require a human before any write", mode: "Assisted", file: "05-multi-agent/dispatch.py -> 05-multi-agent/approval.py" },
  { id: 33, week: 5, title: "Resume after a crash without duplicates", mode: "Assisted", file: "05-multi-agent/queue_store.py -> 05-multi-agent/dispatch.py" },
  { id: 34, week: 5, title: "Bound failures and trace every tool", mode: "Assisted", file: "provider.py -> tests/test_failures.py" },
  { id: 35, week: 5, title: "Audit a dispatcher on a new failure", mode: "Independent", file: "05-multi-agent/dispatch.py -> 05-multi-agent/dispatch_report.md" },
  { id: 36, week: 6, title: "Define a two-policy pilot", mode: "Guided", file: "06-capstone/intake.py -> data/development.jsonl" },
  { id: 37, week: 6, title: "Combine retrieval and policy checks", mode: "Guided", file: "03-rag-assistant/indexer.py -> 06-capstone/intake.py -> 03-rag-assistant/rag.py" },
  { id: 38, week: 6, title: "Connect the reviewer and private API", mode: "Guided", file: "05-multi-agent/dispatch.py -> api.py -> static/index.html" },
  { id: 39, week: 6, title: "Deploy a private staging revision", mode: "Assisted", file: "Dockerfile -> private service -> smoke report" },
  { id: 40, week: 6, title: "Break staging and recover safely", mode: "Assisted", file: "06-capstone/events.py -> 06-capstone/runbook.md" },
  { id: 41, week: 6, title: "Run the sealed evaluation", mode: "Assisted", file: "data/acceptance/ -> 06-capstone/pilot_report.md" },
  { id: 42, week: 6, title: "Handle an unseen travel rule change", mode: "Independent", file: "06-capstone/intake.py -> new tests -> release memo" },
];

export function sessionByDay(day) {
  const n = Number(day);
  if (!Number.isInteger(n) || n < 1 || n > TOTAL_DAYS) return SESSIONS[0];
  return SESSIONS[n - 1];
}
