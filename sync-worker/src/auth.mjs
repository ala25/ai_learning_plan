// Authentication, CORS allowlisting, and constant-time token helpers for Cloudflare Workers.

export async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function randomToken(prefix = "tok", byteLength = 32) {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  const hex = Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${prefix}_${hex}`;
}

export function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  const maxLen = Math.max(ab.length, bb.length);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (ab[i] || 0) ^ (bb[i] || 0);
  }
  return diff === 0;
}

export function parseAllowedOrigins(env) {
  const raw =
    env.ALLOWED_ORIGINS ||
    "https://ala25.github.io,http://localhost:8000,http://127.0.0.1:8000";
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isAllowedOrigin(origin, env) {
  if (!origin) return false;
  const allowed = parseAllowedOrigins(env);
  if (allowed.includes(origin)) return true;
  // Allow localhost/127.0.0.1 on any port only if explicitly configured with wildcard port
  try {
    const u = new URL(origin);
    if (
      (u.hostname === "localhost" || u.hostname === "127.0.0.1") &&
      allowed.some((a) => a.startsWith(`http://${u.hostname}`))
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function isAllowedReturnUrl(returnTo, env) {
  try {
    const u = new URL(returnTo);
    if (!["https:", "http:"].includes(u.protocol)) return false;
    return isAllowedOrigin(u.origin, env);
  } catch {
    return false;
  }
}

export function corsHeaders(request, env) {
  const origin = request.headers.get("Origin");
  const headers = {
    Vary: "Origin",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  };
  if (origin && isAllowedOrigin(origin, env)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
    headers["Access-Control-Allow-Methods"] = "GET, PUT, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
  }
  return headers;
}

function extractBearerToken(request) {
  const auth = request.headers.get("Authorization") || "";
  if (auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)ai_lab_session=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

export async function authenticateRequest(request, env) {
  const token = extractBearerToken(request);
  if (!token) {
    return { ok: false, status: 401, error: "Authentication required." };
  }

  const allowedLogin = (env.ALLOWED_GITHUB_LOGIN || "ala25").toLowerCase();

  // 1. Agent / CLI bearer token (stored only as Worker secret AGENT_API_TOKEN)
  if (env.AGENT_API_TOKEN && timingSafeEqualStr(token, String(env.AGENT_API_TOKEN).trim())) {
    return {
      ok: true,
      learner_id: allowedLogin,
      github_login: allowedLogin,
      method: "agent_token",
      expires_at: null,
    };
  }

  // 2. Browser OAuth session token stored hashed in D1
  const tokenHash = await sha256Hex(token);
  const now = new Date().toISOString();
  const row = await env.PROGRESS_DB.prepare(
    `SELECT learner_id, github_login, expires_at, revoked_at
     FROM auth_sessions
     WHERE token_hash = ?`
  )
    .bind(tokenHash)
    .first();

  if (!row || row.revoked_at || row.expires_at <= now) {
    return { ok: false, status: 401, error: "Invalid or expired session." };
  }

  if (String(row.github_login).toLowerCase() !== allowedLogin) {
    return { ok: false, status: 403, error: "Account not authorized." };
  }

  await env.PROGRESS_DB.prepare(
    `UPDATE auth_sessions SET last_used_at = ? WHERE token_hash = ?`
  )
    .bind(now, tokenHash)
    .run();

  return {
    ok: true,
    learner_id: allowedLogin,
    github_login: row.github_login,
    method: "github_oauth_session",
    token_hash: tokenHash,
    expires_at: row.expires_at,
  };
}
