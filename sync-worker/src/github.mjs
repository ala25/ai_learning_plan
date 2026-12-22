// Milestone-based sanitized GitHub learning-log.md synchronization via GitHub Contents API.
// Uses a least-privilege fine-grained PAT stored exclusively as Worker secret GITHUB_BOT_TOKEN.

import { renderPublicLearningLog } from "./markdown.mjs";

function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64Utf8(b64) {
  const clean = String(b64 || "").replace(/\s+/g, "");
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export async function syncLearningLogToGitHub(env, state) {
  const owner = env.GITHUB_OWNER || "ala25";
  const repo = env.GITHUB_REPO || "ai_learning_plan";
  const branch = env.GITHUB_BRANCH || "curriculum-v3-review";
  const filePath = env.GITHUB_LOG_PATH || "progress/learning-log.md";
  const token = env.GITHUB_BOT_TOKEN;
  const fetcher = env.FETCH_OVERRIDE || fetch;

  const markdown = renderPublicLearningLog(state);

  if (!token) {
    return {
      ok: false,
      committed: false,
      skipped: false,
      error: "GitHub sync token is not configured on the sync worker.",
      markdown,
    };
  }

  const baseUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
  const commonHeaders = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "ai-learning-plan-progress-sync",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  try {
    // 1. Fetch existing file SHA & content on target branch
    const getRes = await fetcher(`${baseUrl}?ref=${encodeURIComponent(branch)}`, {
      method: "GET",
      headers: commonHeaders,
    });

    let existingSha = null;
    if (getRes.status === 200) {
      const data = await getRes.json();
      existingSha = data.sha || null;
      const existingText = data.content ? decodeBase64Utf8(data.content) : "";
      if (existingText.trim() === markdown.trim()) {
        return {
          ok: true,
          committed: false,
          skipped: true,
          sha: existingSha,
          message: "Public learning log is already up to date; skipped redundant commit.",
          markdown,
        };
      }
    } else if (getRes.status !== 404) {
      return {
        ok: false,
        committed: false,
        skipped: false,
        error: `GitHub read failed with HTTP ${getRes.status}.`,
        markdown,
      };
    }

    // 2. Commit updated sanitized learning-log.md
    const commitBody = {
      message: `chore(progress): sync sanitized learning log (rev ${state.revision}) [skip pages]`,
      content: encodeBase64Utf8(markdown),
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    };

    const putRes = await fetcher(baseUrl, {
      method: "PUT",
      headers: {
        ...commonHeaders,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commitBody),
    });

    if (!putRes.ok) {
      return {
        ok: false,
        committed: false,
        skipped: false,
        error: `GitHub commit failed with HTTP ${putRes.status}.`,
        markdown,
      };
    }

    const putData = await putRes.json();
    const commitSha = putData?.commit?.sha || null;
    return {
      ok: true,
      committed: true,
      skipped: false,
      sha: commitSha,
      message: `Committed sanitized progress/learning-log.md on ${branch}.`,
      markdown,
    };
  } catch {
    return {
      ok: false,
      committed: false,
      skipped: false,
      error: "Network error while contacting GitHub API.",
      markdown,
    };
  }
}
