# Automated Learning Progress Synchronization

This document covers the architecture, data model, security controls, setup, sync lifecycle, conflict resolution, and operations for the AI Engineering Lab V3 progress synchronization system.

---

## 1. System Architecture

One authoritative private database (**Cloudflare D1**) sits behind a single-learner authenticated **Cloudflare Worker** API. The interactive GitHub Pages curriculum, local development environment, AI coaching agents, and the public GitHub learning log all derive from this single source of truth.

```mermaid
flowchart LR
  Web["Interactive Website\nala25.github.io/ai_learning_plan\n(localStorage + offline queue)"]
  Agent["Local Dev & AI Agents\nprogress/sync.py\n(local cache + queue)"]
  Worker["Cloudflare Worker API\n(GitHub OAuth allowlist + AGENT_API_TOKEN\nOptimistic locking + Schema/XP derivation)"]
  D1[("Cloudflare D1 (Private)\nCanonical progress JSON\nRevisions, sessions, private notes")]
  GH["Public GitHub Repo\nala25/ai_learning_plan\n(Sanitized progress/learning-log.md)"]
  Pages["GitHub Actions -> gh-pages\n(curriculum/index.html + PLAN.md only)"]

  Web <-->|"HTTPS + Revocable Session Token"| Worker
  Agent <-->|"HTTPS + AGENT_API_TOKEN"| Worker
  Worker <-->|"Transactional SQLite"| D1
  Worker -->|"Milestone-only sanitized commit\n(Worker secret PAT, [skip pages])"| GH
  GH -->|"curriculum/** changes only"| Pages
```

### Why Cloudflare Workers + D1

- **Single source of truth with atomic transactions:** SQLite `UPDATE ... WHERE revision = ?` guarantees optimistic concurrency control so concurrent edits from two devices or an agent never silently overwrite each other.
- **Zero secrets in public frontend or Git:** GitHub OAuth client secret, the agent token, and the least-privilege GitHub bot PAT live exclusively in Cloudflare Worker secrets.
- **Zero cost and no inactivity sleep:** Runs within Cloudflare Workers Free + D1 Free tiers (\$0/month for a single learner) and does not auto-pause after 7 days of inactivity (unlike free hosted Postgres tiers).
- **Strict public/private separation:** Rich private continuity (drafts, reflections, misconceptions, private agent notes) stays in private D1 while `progress/learning-log.md` is generated as a sanitized public summary.

---

## 2. Authoritative Progress Data Model

The canonical JSON document (`schema_version: 1`, `curriculum_version: "v3"`) stored in D1 contains:

- **Course metadata:** `revision` (monotonic integer), `status` (`preview | active | paused | completed`), `updated_at`, `updated_by`, `last_synced_at`.
- **Current checkpoint (`current`):** `week`, `day` (1-42), `lesson_title`, `section` (`first_win | code | build | verify`), `stage` (0-3), `last_completed_step`, `next_unfinished_step`.
- **Derived metrics (`metrics`):** Always computed server-side from `records` (never trusted from client input and never duplicable): `total_xp` (0-4,200), `level` (1-7), `level_title`, `completed_days`, `completion_pct`, and all 6 weekly `badges` (`Locked`, `Assisted`, `Independent`, `Independent retry`).
- **V3 browser records (`records`):** Exact compatibility with `curriculum/index.html` (`pass`, `win`, `code`, `stage`, `help`, `assisted`, `retry`, `note`, `winNote`, `retryNote`, `prediction`, `draft`, `source`, `projectCheck`).
- **Daily learning progress (`days`):** Per-day `objectives`, `concepts_introduced`, `concepts_demonstrated`, `concepts_for_review`, milestone booleans, `independent_challenge_status`, `retry_status`, `test_results[]`, `help_level`, `hints_used`, `reflections_private`, `time_spent_minutes`.
- **Session continuity (`continuity`):** `accomplished`, `understands`, `struggled_with`, `misconceptions_private`, `blockers`, `relevant_files`, `env_state`, `evidence[]`, `next_coaching_instruction`, `outstanding_questions`, `review_topics`, `private_notes`.
- **Session history (`session_history`):** Ordered chronological session summaries.

### Evidence Provenance

Every test result and evidence record carries an explicit `provenance` field so mastery is never inferred from page visits or unverified claims:

- `automated_test` (e.g., `python3 -B check.py N`, `pytest`, or MicroPython harness)
- `agent_observed` (verified directly by an AI agent running commands)
- `independent_demo` (independent transfer / retry demonstration)
- `self_reported` (learner-submitted evidence)

---

## 3. Authentication and Security

Because `ala25/ai_learning_plan` and GitHub Pages are **public**:

1. **Anonymous preview isolation:** Unauthenticated visitors browse the curriculum in preview mode with zero cloud reads or writes. Preview status can never overwrite an active tracked course on the server (`preview_guard`).
2. **Browser authentication (GitHub OAuth):**
   - Clicking **Sign in with GitHub** redirects to `GET /auth/github/start`.
   - The Worker completes the OAuth code exchange server-side using `GITHUB_CLIENT_SECRET`, calls `https://api.github.com/user` with least-privilege scope `read:user`, and **strictly checks `login === ALLOWED_GITHUB_LOGIN` (`ala25`)**. Any other GitHub account receives `403 Forbidden`.
   - The Worker creates a revocable 30-day session token (stored as a SHA-256 hash in D1 `auth_sessions`) and returns a 60-second single-use ticket (`#auth_ticket=...`), which the browser immediately strips from the URL and exchanges via `POST /auth/exchange`.
   - No GitHub PAT or admin credential ever reaches the browser.
3. **Agent / CLI authentication:** `progress/sync.py` sends `Authorization: Bearer <AGENT_API_TOKEN>`, verified via constant-time comparison against Worker secret `AGENT_API_TOKEN`.
4. **CORS allowlisting:** Only configured origins (`https://ala25.github.io`, `http://localhost:*`, `http://127.0.0.1:*`) receive CORS headers.
5. **Prompt-injection defense:** Public `progress/learning-log.md` strips HTML/heading markers, excludes all private free-form fields, and includes an explicit boundary comment reminding agents to treat learner-authored text strictly as data.

---

## 4. Local Setup

No third-party Python packages are required for `progress/sync.py` (standard library only).

```sh
# Store private sync URL and token outside the repository (chmod 0600)
python3 progress/sync.py init-config

# Or export environment variables in your shell session
export AI_LAB_SYNC_URL="https://ai-learning-plan-sync.<your-subdomain>.workers.dev"
export AI_LAB_SYNC_TOKEN="<your-agent-api-token>"

# Verify connectivity and pull latest state
python3 progress/sync.py status
```

Config file location: `~/.config/ai-lab/sync.env` (permissions `0600`, completely outside Git). Local runtime cache stays in gitignored `progress/.sync-cache.json`.

---

## 5. Cloud Infrastructure Setup (Cloudflare + GitHub)

### Step A: Create Cloudflare D1 database and deploy Worker

```sh
cd sync-worker
npm install
npx wrangler login
npx wrangler d1 create ai-learning-plan-progress
```

Copy the returned `database_id` into `sync-worker/wrangler.toml`, then apply migrations:

```sh
npx wrangler d1 migrations apply ai-learning-plan-progress --remote
```

### Step B: Create GitHub OAuth App (for browser sign-in)

In GitHub **Settings -> Developer settings -> OAuth Apps -> New OAuth App**:
- **Homepage URL:** `https://ala25.github.io/ai_learning_plan/`
- **Authorization callback URL:** `https://ai-learning-plan-sync.<your-subdomain>.workers.dev/auth/github/callback`

### Step C: Create least-privilege GitHub fine-grained PAT (for `progress/learning-log.md` sync)

In GitHub **Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens**:
- **Repository access:** Only select repositories -> `ala25/ai_learning_plan`
- **Permissions:** Repository -> **Contents: Read and write** (no other permissions)

### Step D: Set Worker secrets and deploy

```sh
cd sync-worker
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put AGENT_API_TOKEN        # Generate with: openssl rand -hex 32
npx wrangler secret put GITHUB_BOT_TOKEN       # Fine-grained PAT from Step C
npx wrangler deploy
```

### Step E: Connect the website

1. Open `https://ala25.github.io/ai_learning_plan/` -> **Logbook**.
2. Paste your Worker URL (`https://ai-learning-plan-sync.<your-subdomain>.workers.dev`).
3. Click **Sign in with GitHub**.

---

## 6. Synchronization Behavior

- **On page open:** When authenticated, the site pulls the latest canonical state from `GET /api/progress`, restores exact day/stage, drafts, XP, badges, and Logbook continuity.
- **Debounced auto-save:** Draft typing and note edits save immediately to `localStorage` and debounce cloud `PUT /api/progress` by 1.2s (no GitHub commit per keystroke).
- **Milestone auto-sync:** First win, code check pass, full build pass, independent retry, backup migration, and `sync.py pause` push immediately with `sync_github: true`, updating `progress/learning-log.md` only when rendered content actually changes.
- **Header indicator states:** `Synced`, `Saving`, `Offline`, `Pending changes`, `Sync failed`, `Conflict detected`.

---

## 7. Offline Operation

- Both the website (`localStorage` + `ai-engineering-lab.v3.sync`) and CLI (`progress/.sync-cache.json`) always persist locally first.
- While offline, all 42 MicroPython exercises, drafts, notes, and checkpoints continue working uninterrupted.
- On reconnect (`online` event in browser, or `python3 progress/sync.py push` in CLI), pending changes flush automatically. Failed sync attempts retry with exponential backoff (5s, 15s, 30s, 60s) and never silently claim success.

---

## 8. Conflict Resolution

Every write sends `base_revision`. If another device or agent incremented the revision in the meantime, the Worker rejects the blind overwrite with `409 Conflict` and returns `{ server_revision, server_state }`.

- **Website:** Displays `Conflict detected` in the header and a conflict resolution banner in Logbook with three explicit actions:
  1. **Merge safely (recommended):** Calls `POST /api/progress/merge`, preserving non-conflicting days, monotonic completion/XP flags, and combined notes without data loss.
  2. **Keep cloud version:** Adopts the server state.
  3. **Push my local version:** Explicitly overwrites using the updated server revision.
- **CLI (`progress/sync.py`):** Automatically resolves `409` via `/api/progress/merge` (unless `--no-merge` is passed) and reports any conflict fields preserved.

---

## 9. Public GitHub Learning-Log Generation

`sync-worker/src/markdown.mjs` (and matching local fallback in `progress/sync.py render-log`) generates `progress/learning-log.md` from the canonical state:

- Keeps **Current checkpoint** at the very top for instant agent catch-up.
- **Strictly excludes:** `draft`, `prediction`, `note`, `winNote`, `retryNote`, `reflections_private`, `misconceptions_private`, `private_notes`, email addresses, and secret-like token patterns (`ghp_`, `github_pat_`, `sk-`, `Bearer ...`).
- Compares newly rendered Markdown against the current GitHub file and skips commits when unchanged.
- Tags commits with `[skip pages]` so GitHub Pages never rebuilds on progress-only updates.

---

## 10. Agent Integration and Interrupted Sessions

- See [NEW_AGENT.md](../NEW_AGENT.md) and [AGENTS.md](../AGENTS.md).
- Because conversations can end abruptly without an explicit pause, agents call `python3 progress/sync.py checkpoint ...` immediately after every meaningful milestone (saving locally first, then syncing to cloud).
- If an agent lacks credentials or network access, it reads `progress/learning-log.md` and outputs a sanitized **Done / Evidence / Next** handoff note.

---

## 11. Progress Migration (V2 and V3 Backups)

Migrate existing browser exports without duplicating XP, badges, or completed days:

- **From website:** Logbook -> **Import V2 or V3 backup** (automatically calls `POST /api/progress/migrate` when signed in).
- **From CLI:** `python3 progress/sync.py migrate path/to/ai-lab-v3-progress.json --sync-github`.

Because XP and badges are always derived from per-day boolean flags (`win`, `code`, `pass`, `retry`), importing the same backup multiple times is completely idempotent.

---

## 12. Backup and Recovery

- **Browser JSON export:** Logbook -> **Export backup** still downloads `ai-lab-v3-progress.json` at any time.
- **Server revision history:** Every write appends a full snapshot to D1 `progress_revisions`. View recent revisions with `python3 progress/sync.py history` or export from D1 via `npx wrangler d1 export ai-learning-plan-progress --remote --output=backup.sql` (keep outside Git!).
- **Credential recovery:** Rotate `AGENT_API_TOKEN` or `GITHUB_BOT_TOKEN` anytime via `npx wrangler secret put ...` and revoke compromised browser sessions in D1 `auth_sessions`.

---

## 13. Troubleshooting

- **`401 Unauthorized`:** Browser session expired or `AGENT_API_TOKEN` mismatch. Re-sign in via Logbook or re-run `python3 progress/sync.py init-config`.
- **`403 Forbidden` on OAuth callback:** Signed into a GitHub account other than `ALLOWED_GITHUB_LOGIN` (`ala25`). Sign out of GitHub and sign in as `ala25`.
- **`Sync failed` or `Offline`:** Local edits remain safely stored in browser `localStorage` or `progress/.sync-cache.json`. Verify Worker health at `GET <worker-url>/api/health`, then click **Sync now** or run `python3 progress/sync.py push`.
- **GitHub log did not update:** Check `python3 progress/sync.py history` for `github_sync_log` status and confirm `GITHUB_BOT_TOKEN` has `Contents: Read and write` on `ala25/ai_learning_plan` and has not expired.

---

## 14. Deployment and Rollback

### GitHub Pages (`.github/workflows/deploy-pages.yml`)

- Runs automatically only when `curriculum/**` changes on `curriculum-v3-review` or `main`.
- Ignores `progress/**` updates and `[skip pages]` commits so automated learning-log commits never trigger rebuilds or loops.
- Stages ONLY `curriculum/index.html` and `curriculum/PLAN.md` (verified by file count and secret scan) before pushing to `gh-pages`.
- **Rollback:** Either run **Actions -> Deploy Interactive Curriculum to GitHub Pages -> Run workflow** with a known-good commit SHA in `ref`, or revert the latest commit on `gh-pages`.

### Cloudflare Worker

- Deploy updates with `cd sync-worker && npx wrangler deploy`.
- Rollback immediately via `npx wrangler rollback` (or Cloudflare Dashboard -> Workers -> Deployments).
