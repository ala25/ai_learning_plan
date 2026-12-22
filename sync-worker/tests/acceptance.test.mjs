// Automated end-to-end verification of all 15 acceptance criteria using
// isolated synthetic records, real SQLite D1 adapter, live Worker HTTP server,
// and real python3 progress/sync.py CLI invocations.

import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { fileURLToPath } from "node:url";

import worker from "../src/index.mjs";
import { createInitialState } from "../src/model.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKER_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(WORKER_ROOT, "..");
const MIGRATION_SQL = fs.readFileSync(
  path.join(WORKER_ROOT, "migrations", "0001_init.sql"),
  "utf8"
);

// Minimal Cloudflare D1 adapter backed by real Node.js SQLite (in-memory)
class SqliteD1Adapter {
  constructor() {
    this.db = new DatabaseSync(":memory:");
    this.db.exec(MIGRATION_SQL);
  }
  prepare(sql) {
    const db = this.db;
    return {
      _params: [],
      bind(...params) {
        this._params = params.map((v) => (v === undefined ? null : v));
        return this;
      },
      async first() {
        const stmt = db.prepare(sql);
        return stmt.get(...this._params) ?? null;
      },
      async all() {
        const stmt = db.prepare(sql);
        return { results: stmt.all(...this._params) };
      },
      async run() {
        const stmt = db.prepare(sql);
        const info = stmt.run(...this._params);
        return { meta: { changes: Number(info.changes || 0) } };
      },
    };
  }
  close() {
    this.db.close();
  }
}

async function createTestHarness() {
  const d1 = new SqliteD1Adapter();
  const githubFiles = new Map();
  let githubCommitCount = 0;
  let forceGithubFailure = false;
  let oauthLoginToReturn = "ala25";

  const mockFetch = async (url, init = {}) => {
    const u = String(url);
    if (u === "https://github.com/login/oauth/access_token") {
      return new Response(JSON.stringify({ access_token: "mock_gh_oauth_token" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (u === "https://api.github.com/user") {
      return new Response(JSON.stringify({ login: oauthLoginToReturn }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (u.startsWith("https://api.github.com/repos/ala25/ai_learning_plan/contents/")) {
      if (forceGithubFailure) {
        return new Response(JSON.stringify({ message: "Simulated GitHub outage" }), {
          status: 503,
        });
      }
      const key = "progress/learning-log.md";
      if ((init.method || "GET") === "GET") {
        if (!githubFiles.has(key)) {
          return new Response(JSON.stringify({ message: "Not Found" }), { status: 404 });
        }
        const entry = githubFiles.get(key);
        return new Response(
          JSON.stringify({
            sha: entry.sha,
            content: Buffer.from(entry.content, "utf8").toString("base64"),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (init.method === "PUT") {
        const body = JSON.parse(init.body);
        const decoded = Buffer.from(body.content, "base64").toString("utf8");
        githubCommitCount += 1;
        const sha = `commitsha_${githubCommitCount}`;
        githubFiles.set(key, { sha, content: decoded, message: body.message });
        return new Response(JSON.stringify({ commit: { sha } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
    }
    throw new Error(`Unexpected external fetch in test: ${u}`);
  };

  const env = {
    PROGRESS_DB: d1,
    ALLOWED_GITHUB_LOGIN: "ala25",
    GITHUB_OWNER: "ala25",
    GITHUB_REPO: "ai_learning_plan",
    GITHUB_BRANCH: "curriculum-v3-review",
    GITHUB_LOG_PATH: "progress/learning-log.md",
    ALLOWED_ORIGINS: "https://ala25.github.io,http://127.0.0.1:8000",
    GITHUB_CLIENT_ID: "test_client_id",
    GITHUB_CLIENT_SECRET: "test_client_secret",
    AGENT_API_TOKEN: "test_agent_secret_token_0123456789abcdef",
    GITHUB_BOT_TOKEN: "test_github_bot_token_for_mock_only",
    FETCH_OVERRIDE: mockFetch,
  };

  // Start a real local HTTP server forwarding to the Worker so python3 progress/sync.py talks real HTTP
  let forceServerDown = false;
  const server = http.createServer(async (req, res) => {
    if (forceServerDown) {
      res.writeHead(503, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Simulated temporary outage" }));
      return;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const fullUrl = `http://127.0.0.1:${server.address().port}${req.url}`;
    const webReq = new Request(fullUrl, {
      method: req.method,
      headers: req.headers,
      body: ["GET", "HEAD"].includes(req.method) ? undefined : body,
    });
    const webRes = await worker.fetch(webReq, env);
    res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));
    const ab = await webRes.arrayBuffer();
    res.end(Buffer.from(ab));
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  async function mintBrowserToken(login = "ala25") {
    oauthLoginToReturn = login;
    const startRes = await fetch(
      `${baseUrl}/auth/github/start?return_to=${encodeURIComponent("https://ala25.github.io/ai_learning_plan/")}`,
      { redirect: "manual" }
    );
    assert.equal(startRes.status, 302);
    const ghRedirect = new URL(startRes.headers.get("location"));
    const stateNonce = ghRedirect.searchParams.get("state");

    const cbRes = await fetch(
      `${baseUrl}/auth/github/callback?code=fake_code&state=${encodeURIComponent(stateNonce)}`,
      { redirect: "manual" }
    );
    if (login !== "ala25") {
      return { status: cbRes.status, body: await cbRes.json() };
    }
    assert.equal(cbRes.status, 302);
    const appRedirect = new URL(cbRes.headers.get("location"));
    const ticket = decodeURIComponent(appRedirect.hash.split("auth_ticket=")[1]);

    const exRes = await fetch(`${baseUrl}/auth/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
    });
    assert.equal(exRes.status, 200);
    const exData = await exRes.json();
    assert.ok(exData.token.startsWith("sess_"));

    // Confirm single-use ticket cannot be replayed
    const replay = await fetch(`${baseUrl}/auth/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
    });
    assert.equal(replay.status, 401);

    return { status: 200, token: exData.token };
  }

  function runCli(args, cacheFile, { token = env.AGENT_API_TOKEN, url = baseUrl } = {}) {
    return new Promise((resolve, reject) => {
      const child = spawn("python3", [path.join(REPO_ROOT, "progress", "sync.py"), ...args], {
        cwd: REPO_ROOT,
        env: {
          ...process.env,
          AI_LAB_SYNC_URL: url,
          AI_LAB_SYNC_TOKEN: token,
          AI_LAB_SYNC_CACHE: cacheFile,
          AI_LAB_SYNC_CONFIG: path.join(os.tmpdir(), "nonexistent-ai-lab-sync.env"),
        },
      });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (d) => {
        stdout += d.toString("utf8");
      });
      child.stderr.on("data", (d) => {
        stderr += d.toString("utf8");
      });
      child.on("error", reject);
      child.on("close", (status) => resolve({ status, stdout, stderr }));
    });
  }

  return {
    baseUrl,
    env,
    d1,
    server,
    githubFiles,
    getGithubCommitCount: () => githubCommitCount,
    setForceGithubFailure: (v) => {
      forceGithubFailure = v;
    },
    setForceServerDown: (v) => {
      forceServerDown = v;
    },
    mintBrowserToken,
    runCli,
    async close() {
      await new Promise((resolve) => server.close(resolve));
      d1.close();
    },
  };
}

test("AC 1-15: End-to-end progress sync, security, conflicts, offline recovery, migration, and parity", async () => {
  const h = await createTestHarness();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-lab-sync-test-"));

  try {
    // --- AC 9: Unauthorized / anonymous access & wrong GitHub user rejected ---
    const anonGet = await fetch(`${h.baseUrl}/api/progress`);
    assert.equal(anonGet.status, 401);
    const anonPut = await fetch(`${h.baseUrl}/api/progress`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base_revision: 0, state: createInitialState() }),
    });
    assert.equal(anonPut.status, 401);
    const wrongUser = await h.mintBrowserToken("unauthorized_stranger");
    assert.equal(wrongUser.status, 403);

    // Mint two independent browser OAuth sessions for ala25 (Device A and Device B)
    const browserA = await h.mintBrowserToken("ala25");
    const browserB = await h.mintBrowserToken("ala25");
    assert.equal(browserA.status, 200);
    assert.equal(browserB.status, 200);

    // --- AC 1 & AC 7: Complete Day 1 in Browser A + mid-lesson Day 2 draft/stage -> Browser B retrieves identical progress ---
    const initGet = await (
      await fetch(`${h.baseUrl}/api/progress`, {
        headers: { Authorization: `Bearer ${browserA.token}` },
      })
    ).json();
    assert.equal(initGet.revision, 0);
    assert.equal(initGet.state.status, "preview");

    const browserAState = structuredClone(initGet.state);
    browserAState.status = "active";
    browserAState.current.day = 2;
    browserAState.current.stage = 1;
    browserAState.current.section = "code";
    browserAState.current.last_completed_step = "Completed Day 1 checkout rule";
    browserAState.current.next_unfinished_step = "Finish load_reports(path) on Day 2";
    browserAState.records["1"] = {
      pass: true,
      win: true,
      code: true,
      stage: 3,
      help: 2,
      assisted: true,
      retry: false,
      note: "PRIVATE_LEARNER_NOTE_SHOULD_NOT_LEAK user@example.com",
      winNote: "PRIVATE_WIN_NOTE",
      retryNote: "",
      prediction: "PRIVATE_PREDICTION",
      draft: "def is_blocker(report): return True # PRIVATE_DRAFT",
      source: "browser",
      projectCheck: "",
    };
    browserAState.records["2"] = {
      pass: false,
      win: true,
      code: false,
      stage: 1,
      help: 0,
      assisted: false,
      retry: false,
      note: "",
      winNote: "Read bugs.jsonl line 3 blank line",
      retryNote: "",
      prediction: "",
      draft: "def parse_lines(lines):\n    return [l for l in lines if l.strip()]",
      source: "",
      projectCheck: "",
    };

    const putA = await (
      await fetch(`${h.baseUrl}/api/progress`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${browserA.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base_revision: 0,
          state: browserAState,
          summary: "Browser A completed Day 1 and started Day 2",
          sync_github: true,
        }),
      })
    ).json();
    assert.equal(putA.ok, true);
    assert.equal(putA.revision, 1);
    assert.equal(putA.state.metrics.total_xp, 120); // Day 1 (100) + Day 2 win (20)

    // Retrieve from Browser B (different session/device) and verify resume point + draft
    const getB = await (
      await fetch(`${h.baseUrl}/api/progress`, {
        headers: { Authorization: `Bearer ${browserB.token}` },
      })
    ).json();
    assert.equal(getB.revision, 1);
    assert.equal(getB.state.metrics.total_xp, 120);
    assert.equal(getB.state.current.day, 2);
    assert.equal(getB.state.current.stage, 1);
    assert.equal(getB.state.records["2"].draft, browserAState.records["2"].draft);

    // --- AC 10: Preview activity cannot overwrite active course ---
    const previewAttempt = await fetch(`${h.baseUrl}/api/progress`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${browserB.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        base_revision: 1,
        state: { ...createInitialState(), status: "preview" },
      }),
    });
    assert.equal(previewAttempt.status, 400);

    // --- AC 3 & AC 14: Fresh agent retrieves website progress with zero prior cache ---
    const agent1Cache = path.join(tmpDir, "agent1-cache.json");
    const statusRes = await h.runCli(["status", "--json"], agent1Cache);
    assert.equal(statusRes.status, 0, statusRes.stderr);
    const agentStatus = JSON.parse(statusRes.stdout);
    assert.equal(agentStatus.server_revision, 1);
    assert.equal(agentStatus.state.current.day, 2);
    assert.equal(agentStatus.state.metrics.total_xp, 120);

    // --- AC 2 & AC 8: Agent records incremental checkpoint (survives abrupt termination without pause) ---
    const cpRes = await h.runCli(
      [
        "checkpoint",
        "--day",
        "2",
        "--status",
        "active",
        "--section",
        "build",
        "--code",
        "--help-level",
        "2",
        "--test-cmd",
        "python3 -B check.py 2",
        "--test-outcome",
        "1/1 passed",
        "--test-passed",
        "--provenance",
        "automated_test",
        "--last-step",
        "Passed load_reports(path) check",
        "--next-step",
        "Add damaged JSONL line-number error handling",
        "--next-instruction",
        "Ask learner to test load_reports on a broken JSON line and report line number",
        "--understands",
        "JSON Lines parsing and blank-line filtering",
        "--review",
        "Python try/except JSONDecodeError",
        "--misconception",
        "PRIVATE_MISCONCEPTION_DO_NOT_PUBLISH",
        "--private-note",
        "PRIVATE_AGENT_NOTE_ghp_1234567890abcdefghijklmno",
        "--summary",
        "Day 2 load_reports check passed",
        "--sync-github",
      ],
      agent1Cache
    );
    assert.equal(cpRes.status, 0, cpRes.stderr);

    // Verify website sees agent's update immediately (AC 2) AND fresh agent 2 recovers after simulated crash (AC 8 & 14)
    const getAfterAgent = await (
      await fetch(`${h.baseUrl}/api/progress`, {
        headers: { Authorization: `Bearer ${browserA.token}` },
      })
    ).json();
    assert.equal(getAfterAgent.revision, 2);
    assert.equal(getAfterAgent.state.metrics.total_xp, 160); // 120 + 40 code check
    assert.ok(getAfterAgent.state.continuity.review_topics.includes("Python try/except JSONDecodeError"));

    const agent2Cache = path.join(tmpDir, "agent2-cache.json");
    const freshCatchup = await h.runCli(["status"], agent2Cache);
    assert.equal(freshCatchup.status, 0, freshCatchup.stderr);
    assert.match(freshCatchup.stdout, /Day 2: Turn five reports into an inbox/);
    assert.match(freshCatchup.stdout, /Add damaged JSONL line-number error handling/);
    assert.match(freshCatchup.stdout, /160\/4200 XP/);

    // --- AC 4: Verify generated public GitHub learning-log.md is accurate & strictly sanitized ---
    const ghLog = h.githubFiles.get("progress/learning-log.md");
    assert.ok(ghLog, "Expected sanitized learning-log.md committed to mock GitHub");
    assert.match(ghLog.message, /\[skip pages\]/);
    assert.match(ghLog.content, /## Current checkpoint/);
    assert.match(ghLog.content, /160 \/ 4200 XP/);
    assert.match(ghLog.content, /automated test/);
    // Strict privacy assertions: NO private drafts, notes, reflections, misconceptions, emails, or tokens!
    assert.doesNotMatch(ghLog.content, /PRIVATE_LEARNER_NOTE/);
    assert.doesNotMatch(ghLog.content, /PRIVATE_WIN_NOTE/);
    assert.doesNotMatch(ghLog.content, /PRIVATE_PREDICTION/);
    assert.doesNotMatch(ghLog.content, /PRIVATE_DRAFT/);
    assert.doesNotMatch(ghLog.content, /PRIVATE_MISCONCEPTION/);
    assert.doesNotMatch(ghLog.content, /PRIVATE_AGENT_NOTE/);
    assert.doesNotMatch(ghLog.content, /user@example\.com/);
    assert.doesNotMatch(ghLog.content, /ghp_123456/);

    // Confirm redundant GitHub sync with unchanged state skips creating a noisy commit
    const commitsBefore = h.getGithubCommitCount();
    const resyncRes = await (
      await fetch(`${h.baseUrl}/api/progress/sync-github`, {
        method: "POST",
        headers: { Authorization: `Bearer ${browserA.token}` },
      })
    ).json();
    assert.equal(resyncRes.ok, true);
    assert.equal(resyncRes.skipped, true);
    assert.equal(h.getGithubCommitCount(), commitsBefore);

    // --- AC 5 & AC 15: Offline operation, explicit failure reporting, and recovery on reconnect ---
    h.setForceServerDown(true);
    const failedCp = await h.runCli(
      [
        "checkpoint",
        "--day",
        "2",
        "--pass",
        "--last-step",
        "Verified damaged JSONL error reporting",
        "--next-step",
        "Start Day 3: Trace your first model API call",
        "--summary",
        "Completed Day 2 while offline",
      ],
      agent2Cache
    );
    // Must NEVER silently report success when cloud fails!
    assert.notEqual(failedCp.status, 0);
    assert.match(failedCp.stderr, /CLOUD SYNC FAILED/);

    // Reconnect and flush pending queue
    h.setForceServerDown(false);
    const pushRecovered = await h.runCli(["push", "--sync-github"], agent2Cache);
    assert.equal(pushRecovered.status, 0, pushRecovered.stderr);
    assert.match(pushRecovered.stdout, /revision 3/);

    // --- AC 6: Concurrent conflicting edits -> 409 Conflict -> safe merge without data loss ---
    // Browser B still thinks base_revision is 1 and tries to save Day 3 first win
    const staleBState = structuredClone(getB.state);
    staleBState.current.day = 3;
    staleBState.records["3"] = {
      pass: false,
      win: true,
      code: false,
      stage: 1,
      help: 0,
      assisted: false,
      retry: false,
      note: "Started Day 3 offline on Device B",
      winNote: "Tested provider mock",
      retryNote: "",
      prediction: "",
      draft: "def headline_result(status, text): return text",
      source: "",
      projectCheck: "",
    };

    const conflictPut = await fetch(`${h.baseUrl}/api/progress`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${browserB.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        base_revision: 1, // stale! server is at rev 3
        state: staleBState,
        summary: "Stale edit from Browser B",
      }),
    });
    assert.equal(conflictPut.status, 409);
    const conflictBody = await conflictPut.json();
    assert.equal(conflictBody.server_revision, 3);

    // Resolve via safe merge endpoint -> Day 2 pass (from rev 3) AND Day 3 win (from Browser B) BOTH preserved!
    const mergeRes = await (
      await fetch(`${h.baseUrl}/api/progress/merge`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${browserB.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base_revision: 1,
          state: staleBState,
          summary: "Safe merge of Device B Day 3 with Agent Day 2 pass",
        }),
      })
    ).json();
    assert.equal(mergeRes.ok, true);
    assert.equal(mergeRes.revision, 4);
    assert.equal(mergeRes.state.records["1"].pass, true);
    assert.equal(mergeRes.state.records["2"].pass, true); // preserved from rev 3!
    assert.equal(mergeRes.state.records["3"].win, true); // preserved from Device B!
    assert.equal(mergeRes.state.metrics.total_xp, 220); // 100 + 100 + 20

    // --- AC 11: Import V2 backup twice without duplicating XP or badges ---
    const v2BackupPath = path.join(tmpDir, "ai-lab-v2-progress.json");
    const v2Backup = {
      v: 2,
      day: 7,
      records: {
        "1": { pass: true, win: true, code: true, help: 2, note: "V2 Day 1" },
        "7": { pass: true, win: true, code: true, help: 1, note: "V2 Week 1 boss independent" },
      },
    };
    fs.writeFileSync(v2BackupPath, JSON.stringify(v2Backup));

    const mig1 = await h.runCli(["migrate", v2BackupPath], agent2Cache);
    assert.equal(mig1.status, 0, mig1.stderr);
    const afterMig1 = await (
      await fetch(`${h.baseUrl}/api/progress`, {
        headers: { Authorization: `Bearer ${browserA.token}` },
      })
    ).json();
    // Day 1 (100) + Day 2 (100) + Day 3 win (20) + Day 7 (100) = 320 XP (Day 1 NOT duplicated!)
    assert.equal(afterMig1.state.metrics.total_xp, 320);
    assert.equal(afterMig1.state.metrics.badges["1"].status, "Independent");

    // Re-importing the exact same backup must keep XP identical (320, never 520!)
    const mig2 = await h.runCli(["migrate", v2BackupPath], agent2Cache);
    assert.equal(mig2.status, 0, mig2.stderr);
    const afterMig2 = await (
      await fetch(`${h.baseUrl}/api/progress`, {
        headers: { Authorization: `Bearer ${browserA.token}` },
      })
    ).json();
    assert.equal(afterMig2.state.metrics.total_xp, 320);

    // --- AC 12: Curriculum parity verification passes 100% ---
    const parityOut = execFileSync("python3", ["verify_parity.py"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    assert.match(parityOut, /V2 parity passed: 42 days, 209 cases, 18 starter checks, 96 hours/);

    // --- AC 13: GitHub Pages workflow & index.html script syntax validation ---
    const workflow = fs.readFileSync(
      path.join(REPO_ROOT, ".github", "workflows", "deploy-pages.yml"),
      "utf8"
    );
    assert.match(workflow, /curriculum\/\*\*/);
    assert.match(workflow, /\[skip pages\]/);
    assert.match(workflow, /cp curriculum\/index\.html _site\/index\.html/);
    assert.match(workflow, /cp curriculum\/PLAN\.md _site\/PLAN\.md/);

    // Verify curriculum/index.html inline JavaScript parses cleanly with zero syntax errors
    const html = fs.readFileSync(path.join(REPO_ROOT, "curriculum", "index.html"), "utf8");
    const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(scriptMatches.length >= 1, "Expected inline app script in curriculum/index.html");
    const appScript = scriptMatches[scriptMatches.length - 1][1];
    // Compiling with Function validates full JS syntax without executing DOM code
    new Function(appScript);

    // Verify required header indicator states and Logbook elements exist in curriculum/index.html
    for (const label of ["Synced", "Saving", "Offline", "Pending changes", "Sync failed", "Conflict detected"]) {
      assert.ok(html.includes(label), `Missing sync state label: ${label}`);
    }
    for (const section of [
      "Current learning checkpoint",
      "Resume learning",
      "Recent accomplishments",
      "Concepts requiring review",
      "Current blockers",
      "Session history",
    ]) {
      assert.ok(html.includes(section), `Missing enhanced Logbook section: ${section}`);
    }

    // Verify NEW_AGENT.md and docs/PROGRESS_SYNC.md exist
    assert.ok(fs.existsSync(path.join(REPO_ROOT, "NEW_AGENT.md")));
    assert.ok(fs.existsSync(path.join(REPO_ROOT, "docs", "PROGRESS_SYNC.md")));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    await h.close();
  }
});
