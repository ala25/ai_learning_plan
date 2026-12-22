// Cloudflare Worker API for AI Engineering Lab V3 progress synchronization.

import {
  authenticateRequest,
  corsHeaders,
  isAllowedReturnUrl,
  randomToken,
  sha256Hex,
} from "./auth.mjs";
import { syncLearningLogToGitHub } from "./github.mjs";
import { renderPublicLearningLog } from "./markdown.mjs";
import {
  SCHEMA_VERSION,
  createInitialState,
  mergeStates,
  migrateBackupIntoState,
  normalizeState,
  nowIso,
} from "./model.mjs";

function jsonResponse(request, env, payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(request, env),
      ...extraHeaders,
    },
  });
}

async function ensureProgressRow(env, learnerId) {
  const existing = await env.PROGRESS_DB.prepare(
    `SELECT learner_id, schema_version, revision, state_json, updated_at, updated_by,
            last_github_sync_rev, last_github_sync_sha, last_github_sync_at, last_github_sync_error
     FROM progress_state
     WHERE learner_id = ?`
  )
    .bind(learnerId)
    .first();

  if (existing) {
    return {
      row: existing,
      state: normalizeState(JSON.parse(existing.state_json), {
        actor: existing.updated_by,
        now: existing.updated_at,
      }),
    };
  }

  const now = nowIso();
  const initial = createInitialState(now);
  await env.PROGRESS_DB.prepare(
    `INSERT OR IGNORE INTO progress_state
      (learner_id, schema_version, revision, state_json, updated_at, updated_by, last_github_sync_rev)
     VALUES (?, ?, 0, ?, ?, 'system', -1)`
  )
    .bind(learnerId, SCHEMA_VERSION, JSON.stringify(initial), now)
    .run();

  const created = await env.PROGRESS_DB.prepare(
    `SELECT learner_id, schema_version, revision, state_json, updated_at, updated_by,
            last_github_sync_rev, last_github_sync_sha, last_github_sync_at, last_github_sync_error
     FROM progress_state
     WHERE learner_id = ?`
  )
    .bind(learnerId)
    .first();

  return {
    row: created,
    state: normalizeState(JSON.parse(created.state_json)),
  };
}

function formatGitHubSyncMeta(row) {
  return {
    last_synced_revision: row?.last_github_sync_rev ?? -1,
    last_commit_sha: row?.last_github_sync_sha ?? null,
    last_synced_at: row?.last_github_sync_at ?? null,
    last_error: row?.last_github_sync_error ?? null,
  };
}

async function recordGitHubSync(env, learnerId, revision, result) {
  const now = nowIso();
  const status = result.ok ? (result.skipped ? "skipped" : "committed") : "failed";
  await env.PROGRESS_DB.prepare(
    `INSERT INTO github_sync_log (learner_id, revision, status, commit_sha, message, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(
      learnerId,
      revision,
      status,
      result.sha || null,
      result.message || result.error || "",
      now
    )
    .run();

  if (result.ok) {
    await env.PROGRESS_DB.prepare(
      `UPDATE progress_state
       SET last_github_sync_rev = ?, last_github_sync_sha = COALESCE(?, last_github_sync_sha),
           last_github_sync_at = ?, last_github_sync_error = NULL
       WHERE learner_id = ?`
    )
      .bind(revision, result.sha || null, now, learnerId)
      .run();
  } else {
    await env.PROGRESS_DB.prepare(
      `UPDATE progress_state
       SET last_github_sync_error = ?
       WHERE learner_id = ?`
    )
      .bind(result.error || "GitHub sync failed.", learnerId)
      .run();
  }
}

async function commitRevision(env, learnerId, expectedRevision, nextState, { actor, source, summary }) {
  const now = nowIso();
  const nextRevision = expectedRevision + 1;
  const normalized = normalizeState(
    {
      ...nextState,
      revision: nextRevision,
      updated_at: now,
      updated_by: actor,
      last_synced_at: now,
    },
    { actor, now }
  );

  const res = await env.PROGRESS_DB.prepare(
    `UPDATE progress_state
     SET revision = ?, state_json = ?, updated_at = ?, updated_by = ?
     WHERE learner_id = ? AND revision = ?`
  )
    .bind(nextRevision, JSON.stringify(normalized), now, actor, learnerId, expectedRevision)
    .run();

  const changed = res?.meta?.changes ?? res?.changes ?? 0;
  if (changed === 0) {
    return { ok: false, conflict: true };
  }

  await env.PROGRESS_DB.prepare(
    `INSERT INTO progress_revisions (learner_id, revision, actor, source, summary, state_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      learnerId,
      nextRevision,
      actor,
      source || "api",
      String(summary || `Progress updated to rev ${nextRevision}`).slice(0, 300),
      JSON.stringify(normalized),
      now
    )
    .run();

  return { ok: true, revision: nextRevision, state: normalized };
}

async function handleOAuthStart(request, env, url) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return jsonResponse(request, env, { error: "GitHub OAuth is not configured." }, 503);
  }
  const returnTo =
    url.searchParams.get("return_to") || "https://ala25.github.io/ai_learning_plan/";
  if (!isAllowedReturnUrl(returnTo, env)) {
    return jsonResponse(request, env, { error: "Disallowed return_to URL." }, 400);
  }
  const stateNonce = randomToken("oauth", 24);
  const now = new Date();
  const expires = new Date(now.getTime() + 10 * 60 * 1000);
  await env.PROGRESS_DB.prepare(
    `INSERT INTO oauth_states (state_nonce, return_to, created_at, expires_at)
     VALUES (?, ?, ?, ?)`
  )
    .bind(stateNonce, returnTo, now.toISOString(), expires.toISOString())
    .run();

  const callbackUrl = `${url.origin}/auth/github/callback`;
  const ghUrl = new URL("https://github.com/login/oauth/authorize");
  ghUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  ghUrl.searchParams.set("redirect_uri", callbackUrl);
  ghUrl.searchParams.set("scope", "read:user");
  ghUrl.searchParams.set("state", stateNonce);

  return Response.redirect(ghUrl.toString(), 302);
}

async function handleOAuthCallback(request, env, url) {
  const code = url.searchParams.get("code") || "";
  const stateNonce = url.searchParams.get("state") || "";
  if (!code || !stateNonce) {
    return jsonResponse(request, env, { error: "Missing OAuth code or state." }, 400);
  }

  const now = new Date();
  const row = await env.PROGRESS_DB.prepare(
    `SELECT state_nonce, return_to, expires_at FROM oauth_states WHERE state_nonce = ?`
  )
    .bind(stateNonce)
    .first();

  await env.PROGRESS_DB.prepare(`DELETE FROM oauth_states WHERE state_nonce = ?`)
    .bind(stateNonce)
    .run();

  if (!row || row.expires_at <= now.toISOString()) {
    return jsonResponse(request, env, { error: "OAuth state expired or invalid." }, 400);
  }

  const fetcher = env.FETCH_OVERRIDE || fetch;
  const tokenRes = await fetcher("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "ai-learning-plan-progress-sync",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/auth/github/callback`,
    }),
  });

  if (!tokenRes.ok) {
    return jsonResponse(request, env, { error: "OAuth token exchange failed." }, 502);
  }
  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    return jsonResponse(request, env, { error: "GitHub did not return an access token." }, 401);
  }

  const userRes = await fetcher("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "ai-learning-plan-progress-sync",
    },
  });
  if (!userRes.ok) {
    return jsonResponse(request, env, { error: "Unable to verify GitHub identity." }, 502);
  }
  const user = await userRes.json();
  const allowedLogin = (env.ALLOWED_GITHUB_LOGIN || "ala25").toLowerCase();
  if (!user.login || String(user.login).toLowerCase() !== allowedLogin) {
    return jsonResponse(
      request,
      env,
      { error: "This GitHub account is not authorized for this personal curriculum." },
      403
    );
  }

  // Create revocable 30-day server-side session and a 60-second single-use exchange ticket
  const sessionToken = randomToken("sess", 32);
  const sessionHash = await sha256Hex(sessionToken);
  const sessionExpires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  await env.PROGRESS_DB.prepare(
    `INSERT INTO auth_sessions (token_hash, learner_id, github_login, device_label, created_at, expires_at, last_used_at)
     VALUES (?, ?, ?, 'browser', ?, ?, ?)`
  )
    .bind(sessionHash, allowedLogin, user.login, now.toISOString(), sessionExpires, now.toISOString())
    .run();

  const ticket = randomToken("tkt", 24);
  const ticketHash = await sha256Hex(ticket);
  const ticketExpires = new Date(now.getTime() + 60 * 1000).toISOString();
  await env.PROGRESS_DB.prepare(
    `INSERT INTO auth_tickets (ticket_hash, session_token, learner_id, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?)`
  )
    .bind(ticketHash, sessionToken, allowedLogin, now.toISOString(), ticketExpires)
    .run();

  const dest = new URL(row.return_to);
  dest.hash = `auth_ticket=${encodeURIComponent(ticket)}`;
  return Response.redirect(dest.toString(), 302);
}

async function handleTicketExchange(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(request, env, { error: "Invalid JSON body." }, 400);
  }
  const ticket = typeof body?.ticket === "string" ? body.ticket.trim() : "";
  if (!ticket) {
    return jsonResponse(request, env, { error: "Missing auth ticket." }, 400);
  }
  const ticketHash = await sha256Hex(ticket);
  const now = nowIso();
  const row = await env.PROGRESS_DB.prepare(
    `SELECT ticket_hash, session_token, learner_id, expires_at, used_at
     FROM auth_tickets WHERE ticket_hash = ?`
  )
    .bind(ticketHash)
    .first();

  if (!row || row.used_at || row.expires_at <= now) {
    return jsonResponse(request, env, { error: "Ticket expired or already used." }, 401);
  }

  await env.PROGRESS_DB.prepare(
    `UPDATE auth_tickets SET used_at = ? WHERE ticket_hash = ?`
  )
    .bind(now, ticketHash)
    .run();

  return jsonResponse(request, env, {
    ok: true,
    token: row.session_token,
    learner_id: row.learner_id,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    // Public health check (contains no learner progress data)
    if (request.method === "GET" && path === "/api/health") {
      return jsonResponse(request, env, {
        ok: true,
        service: "ai-learning-plan-sync",
        schema_version: SCHEMA_VERSION,
      });
    }

    // OAuth endpoints
    if (request.method === "GET" && path === "/auth/github/start") {
      return handleOAuthStart(request, env, url);
    }
    if (request.method === "GET" && path === "/auth/github/callback") {
      return handleOAuthCallback(request, env, url);
    }
    if (request.method === "POST" && path === "/auth/exchange") {
      return handleTicketExchange(request, env);
    }

    // All remaining endpoints require server-side authentication
    const auth = await authenticateRequest(request, env);
    if (!auth.ok) {
      return jsonResponse(request, env, { error: auth.error }, auth.status);
    }

    if (request.method === "GET" && path === "/auth/me") {
      return jsonResponse(request, env, {
        authenticated: true,
        learner_id: auth.learner_id,
        github_login: auth.github_login,
        method: auth.method,
        expires_at: auth.expires_at,
      });
    }

    if (request.method === "POST" && path === "/auth/logout") {
      if (auth.token_hash) {
        await env.PROGRESS_DB.prepare(
          `UPDATE auth_sessions SET revoked_at = ? WHERE token_hash = ?`
        )
          .bind(nowIso(), auth.token_hash)
          .run();
      }
      return jsonResponse(request, env, { ok: true });
    }

    if (request.method === "GET" && path === "/api/progress") {
      const { row, state } = await ensureProgressRow(env, auth.learner_id);
      return jsonResponse(request, env, {
        ok: true,
        revision: row.revision,
        state,
        github_sync: formatGitHubSyncMeta(row),
      });
    }

    if (request.method === "GET" && path === "/api/progress/render-log") {
      const { row, state } = await ensureProgressRow(env, auth.learner_id);
      return jsonResponse(request, env, {
        ok: true,
        revision: row.revision,
        markdown: renderPublicLearningLog(state),
      });
    }

    if (request.method === "GET" && path === "/api/progress/history") {
      const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") || 20)));
      const { state } = await ensureProgressRow(env, auth.learner_id);
      const revRows = await env.PROGRESS_DB.prepare(
        `SELECT revision, actor, source, summary, created_at
         FROM progress_revisions
         WHERE learner_id = ?
         ORDER BY revision DESC
         LIMIT ?`
      )
        .bind(auth.learner_id, limit)
        .all();

      const ghRows = await env.PROGRESS_DB.prepare(
        `SELECT revision, status, commit_sha, message, created_at
         FROM github_sync_log
         WHERE learner_id = ?
         ORDER BY id DESC
         LIMIT 10`
      )
        .bind(auth.learner_id)
        .all();

      return jsonResponse(request, env, {
        ok: true,
        revisions: revRows?.results || [],
        session_history: state.session_history.slice(0, limit),
        github_sync_log: ghRows?.results || [],
      });
    }

    if (request.method === "PUT" && path === "/api/progress") {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse(request, env, { error: "Invalid JSON body." }, 400);
      }

      const baseRevision = body?.base_revision;
      if (!Number.isInteger(baseRevision) || baseRevision < 0) {
        return jsonResponse(
          request,
          env,
          { error: "Integer base_revision is required for optimistic concurrency control." },
          400
        );
      }

      if (!body?.state || typeof body.state !== "object") {
        return jsonResponse(request, env, { error: "state object is required." }, 400);
      }

      // Guardrail: reject preview writes attempting to overwrite an already active course
      const { row, state: currentServerState } = await ensureProgressRow(env, auth.learner_id);
      if (body.state.status === "preview" && currentServerState.status !== "preview") {
        return jsonResponse(
          request,
          env,
          {
            error: "Preview activity cannot overwrite an active course.",
            code: "preview_guard",
          },
          400
        );
      }

      if (baseRevision !== row.revision) {
        return jsonResponse(
          request,
          env,
          {
            error: "Conflict detected: progress was updated by another session.",
            code: "conflict",
            server_revision: row.revision,
            server_state: currentServerState,
          },
          409
        );
      }

      const actor = body.actor || (auth.method === "agent_token" ? "agent" : "web");
      const source = body.source || actor;
      const committed = await commitRevision(env, auth.learner_id, baseRevision, body.state, {
        actor,
        source,
        summary: body.summary,
      });

      if (!committed.ok) {
        const latest = await ensureProgressRow(env, auth.learner_id);
        return jsonResponse(
          request,
          env,
          {
            error: "Conflict detected during commit.",
            code: "conflict",
            server_revision: latest.row.revision,
            server_state: latest.state,
          },
          409
        );
      }

      let githubSyncResult = null;
      if (body.sync_github) {
        githubSyncResult = await syncLearningLogToGitHub(env, committed.state);
        await recordGitHubSync(env, auth.learner_id, committed.revision, githubSyncResult);
      }

      return jsonResponse(request, env, {
        ok: true,
        revision: committed.revision,
        state: committed.state,
        github_sync: githubSyncResult
          ? {
              ok: githubSyncResult.ok,
              committed: githubSyncResult.committed,
              skipped: githubSyncResult.skipped,
              sha: githubSyncResult.sha || null,
              message: githubSyncResult.message || githubSyncResult.error || "",
            }
          : null,
      });
    }

    if (request.method === "POST" && path === "/api/progress/merge") {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse(request, env, { error: "Invalid JSON body." }, 400);
      }
      if (!body?.state || typeof body.state !== "object") {
        return jsonResponse(request, env, { error: "state object is required." }, 400);
      }

      const { row, state: serverState } = await ensureProgressRow(env, auth.learner_id);
      if (body.state.status === "preview" && serverState.status !== "preview") {
        return jsonResponse(
          request,
          env,
          { error: "Preview activity cannot modify active progress.", code: "preview_guard" },
          400
        );
      }

      const actor = body.actor || (auth.method === "agent_token" ? "agent" : "web");
      const { merged, conflicts } = mergeStates(serverState, body.state, { actor });
      const committed = await commitRevision(env, auth.learner_id, row.revision, merged, {
        actor,
        source: body.source || "merge",
        summary:
          body.summary ||
          `Merged concurrent updates (${conflicts.length} conflict note(s) preserved).`,
      });

      if (!committed.ok) {
        const latest = await ensureProgressRow(env, auth.learner_id);
        return jsonResponse(
          request,
          env,
          {
            error: "Concurrent write during merge; please retry.",
            code: "conflict",
            server_revision: latest.row.revision,
            server_state: latest.state,
          },
          409
        );
      }

      let githubSyncResult = null;
      if (body.sync_github) {
        githubSyncResult = await syncLearningLogToGitHub(env, committed.state);
        await recordGitHubSync(env, auth.learner_id, committed.revision, githubSyncResult);
      }

      return jsonResponse(request, env, {
        ok: true,
        revision: committed.revision,
        state: committed.state,
        conflicts,
        github_sync: githubSyncResult
          ? {
              ok: githubSyncResult.ok,
              committed: githubSyncResult.committed,
              skipped: githubSyncResult.skipped,
              sha: githubSyncResult.sha || null,
              message: githubSyncResult.message || githubSyncResult.error || "",
            }
          : null,
      });
    }

    if (request.method === "POST" && path === "/api/progress/migrate") {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse(request, env, { error: "Invalid JSON body." }, 400);
      }
      const { row, state: serverState } = await ensureProgressRow(env, auth.learner_id);
      const migrated = migrateBackupIntoState(serverState, body?.backup, {
        actor: auth.method === "agent_token" ? "cli-migration" : "web-migration",
      });
      if (!migrated.ok) {
        return jsonResponse(request, env, { error: migrated.error }, 400);
      }

      const committed = await commitRevision(env, auth.learner_id, row.revision, migrated.merged, {
        actor: "migration",
        source: "migration",
        summary: `Migrated V${body.backup.v} backup safely (total XP: ${migrated.merged.metrics.total_xp})`,
      });

      if (!committed.ok) {
        return jsonResponse(request, env, { error: "Concurrent update during migration; retry." }, 409);
      }

      let githubSyncResult = null;
      if (body.sync_github) {
        githubSyncResult = await syncLearningLogToGitHub(env, committed.state);
        await recordGitHubSync(env, auth.learner_id, committed.revision, githubSyncResult);
      }

      return jsonResponse(request, env, {
        ok: true,
        revision: committed.revision,
        state: committed.state,
        conflicts: migrated.conflicts,
        github_sync: githubSyncResult
          ? {
              ok: githubSyncResult.ok,
              committed: githubSyncResult.committed,
              skipped: githubSyncResult.skipped,
              sha: githubSyncResult.sha || null,
              message: githubSyncResult.message || githubSyncResult.error || "",
            }
          : null,
      });
    }

    if (request.method === "POST" && path === "/api/progress/sync-github") {
      const { row, state } = await ensureProgressRow(env, auth.learner_id);
      const result = await syncLearningLogToGitHub(env, state);
      await recordGitHubSync(env, auth.learner_id, row.revision, result);
      return jsonResponse(
        request,
        env,
        {
          ok: result.ok,
          revision: row.revision,
          committed: result.committed,
          skipped: result.skipped,
          sha: result.sha || null,
          message: result.message || result.error || "",
        },
        result.ok ? 200 : 502
      );
    }

    return jsonResponse(request, env, { error: "Not found." }, 404);
  },
};
