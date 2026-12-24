// Canonical progress data model, validation, derived XP/badges, migration, and conflict-safe merge.

import {
  BADGE_NAMES,
  CURRICULUM_VERSION,
  LEVEL_TITLES,
  MAX_XP,
  SESSIONS,
  STAGE_NAMES,
  TOTAL_DAYS,
  XP_PER_LEVEL,
  sessionByDay,
} from "./curriculum-meta.mjs";

export const SCHEMA_VERSION = 1;
export const VALID_STATUSES = new Set(["preview", "active", "paused", "completed"]);
export const VALID_PROVENANCE = new Set([
  "self_reported",
  "agent_observed",
  "automated_test",
  "independent_demo",
]);

export function nowIso() {
  return new Date().toISOString();
}

export function blankRecord() {
  return {
    pass: false,
    win: false,
    code: false,
    stage: 0,
    help: 0,
    assisted: false,
    retry: false,
    note: "",
    winNote: "",
    retryNote: "",
    prediction: "",
    draft: undefined,
    source: "",
    projectCheck: "",
  };
}

export function blankDayDetail() {
  return {
    objectives: [],
    concepts_introduced: [],
    concepts_demonstrated: [],
    concepts_for_review: [],
    first_win_done: false,
    coding_done: false,
    project_done: false,
    verification_done: false,
    independent_challenge_status: "not_applicable",
    retry_status: "none",
    test_results: [],
    help_level: 0,
    hints_used: [],
    reflections_private: "",
    time_spent_minutes: null,
    updated_at: null,
  };
}

export function createInitialState(now = nowIso()) {
  const state = {
    schema_version: SCHEMA_VERSION,
    curriculum_version: CURRICULUM_VERSION,
    revision: 0,
    status: "preview",
    updated_at: now,
    updated_by: "system",
    last_synced_at: null,
    current: {
      week: 1,
      day: 1,
      lesson_title: SESSIONS[0].title,
      section: "first_win",
      stage: 0,
      last_completed_step: "Day 1 preview theory discussion",
      next_unfinished_step:
        "Implement is_blocker(report) in projects/01-bug-triage/triage.py",
    },
    metrics: {},
    records: {},
    days: {},
    continuity: {
      accomplished: [
        "Completed Day 1 preview study discussion on grounded refund policies, RAG retrieval, and content-hash re-embedding tradeoffs.",
      ],
      understands: [
        "Why models need retrieved evidence for company-specific policies.",
        "Content-hash reuse during indexing requires keeping embedding configuration unchanged.",
      ],
      struggled_with: [],
      misconceptions_private: [],
      blockers: [],
      relevant_files: [
        "projects/01-bug-triage/triage.py",
        "projects/01-bug-triage/warmup.py",
        "projects/data/bugs.jsonl",
      ],
      env_state: "Preview paused; no tracked builds recorded yet.",
      evidence: [],
      next_coaching_instruction:
        "Open projects/01-bug-triage/triage.py at is_blocker(report) and ask the learner to replace the placeholder with a boolean rule checking area == 'checkout' and impact == 'blocked'.",
      outstanding_questions: [],
      review_topics: [],
      private_notes: "",
    },
    session_history: [],
  };
  state.metrics = deriveMetrics(state.records);
  return state;
}

export function xpForRecord(r) {
  if (!r) return 0;
  return (r.win ? 20 : 0) + (r.code ? 40 : 0) + (r.pass ? 40 : 0);
}

export function bossStateForWeek(records, weekIndex) {
  const bossDay = String(weekIndex * 7 + 7);
  const r = records?.[bossDay];
  if (!r?.pass) return "Locked";
  if (r.retry && typeof r.retryNote === "string" && r.retryNote.trim()) {
    return "Independent retry";
  }
  if (r.help === 1 && !r.assisted) return "Independent";
  return "Assisted";
}

export function deriveMetrics(records = {}) {
  let totalXp = 0;
  let completedDays = 0;
  for (const s of SESSIONS) {
    const r = records[String(s.id)];
    if (!r) continue;
    totalXp += xpForRecord(r);
    if (r.pass) completedDays += 1;
  }
  totalXp = Math.min(MAX_XP, totalXp);
  const level = Math.min(7, 1 + Math.floor(totalXp / XP_PER_LEVEL));
  const badges = {};
  for (let w = 0; w < 6; w += 1) {
    badges[String(w + 1)] = {
      name: BADGE_NAMES[w],
      status: bossStateForWeek(records, w),
      earned: bossStateForWeek(records, w) !== "Locked",
    };
  }
  return {
    total_xp: totalXp,
    max_xp: MAX_XP,
    level,
    level_title: LEVEL_TITLES[level - 1],
    completed_days: completedDays,
    total_days: TOTAL_DAYS,
    completion_pct: Math.round((completedDays / TOTAL_DAYS) * 1000) / 10,
    badges,
  };
}

export function normalizeRecord(raw = {}) {
  const r = {
    pass: Boolean(raw.pass),
    win: Boolean(raw.win),
    code: Boolean(raw.code),
    stage: [0, 1, 2, 3].includes(Number(raw.stage)) ? Number(raw.stage) : undefined,
    help: [0, 1, 2, 3].includes(Number(raw.help)) ? Number(raw.help) : 0,
    assisted: Boolean(raw.assisted),
    retry: Boolean(raw.retry),
    note: typeof raw.note === "string" ? raw.note : "",
    winNote: typeof raw.winNote === "string" ? raw.winNote : "",
    retryNote: typeof raw.retryNote === "string" ? raw.retryNote : "",
    prediction: typeof raw.prediction === "string" ? raw.prediction : "",
    source: typeof raw.source === "string" ? raw.source : "",
    projectCheck: typeof raw.projectCheck === "string" ? raw.projectCheck : "",
  };
  if (typeof raw.draft === "string") r.draft = raw.draft;
  if (r.pass) {
    r.win = true;
    r.code = true;
  }
  if (r.stage === undefined) {
    r.stage = r.pass ? 3 : r.win ? 1 : 0;
  }
  if (r.assisted && r.help === 1) r.help = 2;
  if (!r.retryNote.trim()) r.retry = false;
  return r;
}

function dedupeStrings(arr, limit = 50) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= limit) break;
  }
  return out;
}

function normalizeTestResult(t) {
  if (!t || typeof t !== "object") return null;
  const provenance = VALID_PROVENANCE.has(t.provenance)
    ? t.provenance
    : "self_reported";
  return {
    day: Number.isInteger(Number(t.day)) ? Number(t.day) : null,
    command: typeof t.command === "string" ? t.command.slice(0, 300) : "",
    outcome: typeof t.outcome === "string" ? t.outcome.slice(0, 300) : "",
    passed: Boolean(t.passed),
    provenance,
    timestamp: typeof t.timestamp === "string" ? t.timestamp : nowIso(),
  };
}

function normalizeEvidenceItem(e) {
  if (typeof e === "string") {
    return {
      summary: e.trim().slice(0, 400),
      provenance: "self_reported",
      timestamp: nowIso(),
    };
  }
  if (!e || typeof e !== "object") return null;
  const summary = typeof e.summary === "string" ? e.summary.trim().slice(0, 400) : "";
  if (!summary) return null;
  return {
    day: Number.isInteger(Number(e.day)) ? Number(e.day) : null,
    summary,
    command: typeof e.command === "string" ? e.command.slice(0, 300) : "",
    provenance: VALID_PROVENANCE.has(e.provenance) ? e.provenance : "self_reported",
    timestamp: typeof e.timestamp === "string" ? e.timestamp : nowIso(),
  };
}

function dedupeByKey(arr, keyFn, limit = 100) {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    if (!item) continue;
    const key = keyFn(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

function normalizeDayDetail(dayNum, raw = {}, record = null) {
  const base = blankDayDetail();
  const session = sessionByDay(dayNum);
  const d = {
    ...base,
    objectives: dedupeStrings(raw.objectives, 20),
    concepts_introduced: dedupeStrings(raw.concepts_introduced, 30),
    concepts_demonstrated: dedupeStrings(raw.concepts_demonstrated, 30),
    concepts_for_review: dedupeStrings(raw.concepts_for_review, 30),
    first_win_done: Boolean(raw.first_win_done || record?.win),
    coding_done: Boolean(raw.coding_done || record?.code),
    project_done: Boolean(raw.project_done || record?.pass),
    verification_done: Boolean(raw.verification_done || record?.pass),
    independent_challenge_status:
      session.mode === "Independent"
        ? typeof raw.independent_challenge_status === "string"
          ? raw.independent_challenge_status
          : record?.pass
            ? record?.help === 1 && !record?.assisted
              ? "independent"
              : "assisted"
            : "pending"
        : "not_applicable",
    retry_status: record?.retry
      ? "completed"
      : typeof raw.retry_status === "string"
        ? raw.retry_status
        : "none",
    test_results: dedupeByKey(
      Array.isArray(raw.test_results) ? raw.test_results.map(normalizeTestResult) : [],
      (x) => `${x.command}|${x.outcome}|${x.provenance}`,
      30
    ),
    help_level: [0, 1, 2, 3].includes(Number(raw.help_level))
      ? Number(raw.help_level)
      : record?.help || 0,
    hints_used: dedupeStrings(raw.hints_used, 30),
    reflections_private:
      typeof raw.reflections_private === "string" ? raw.reflections_private.slice(0, 4000) : "",
    time_spent_minutes:
      typeof raw.time_spent_minutes === "number" && Number.isFinite(raw.time_spent_minutes) && raw.time_spent_minutes >= 0
        ? Math.round(raw.time_spent_minutes)
        : null,
    updated_at: typeof raw.updated_at === "string" ? raw.updated_at : null,
  };
  return d;
}

function normalizeSessionEntry(s) {
  if (!s || typeof s !== "object") return null;
  const timestamp = typeof s.timestamp === "string" ? s.timestamp : nowIso();
  const id =
    typeof s.id === "string" && s.id.trim()
      ? s.id.trim()
      : `sess-${timestamp.replace(/[^0-9]/g, "").slice(0, 14)}-${s.day || 1}`;
  return {
    id,
    timestamp,
    source: typeof s.source === "string" ? s.source : "agent",
    day: Number.isInteger(Number(s.day)) ? Number(s.day) : 1,
    summary: typeof s.summary === "string" ? s.summary.trim().slice(0, 800) : "",
    accomplished: dedupeStrings(s.accomplished, 20),
    evidence: dedupeByKey(
      Array.isArray(s.evidence) ? s.evidence.map(normalizeEvidenceItem) : [],
      (x) => `${x.summary}|${x.provenance}`,
      15
    ),
    help_level: [0, 1, 2, 3].includes(Number(s.help_level)) ? Number(s.help_level) : 0,
    next_step: typeof s.next_step === "string" ? s.next_step.trim().slice(0, 400) : "",
    private_notes: typeof s.private_notes === "string" ? s.private_notes.slice(0, 4000) : "",
  };
}

export function normalizeState(raw, { actor = "api", now = nowIso() } = {}) {
  const base = createInitialState(now);
  const src = raw && typeof raw === "object" ? raw : {};

  const status = VALID_STATUSES.has(src.status) ? src.status : base.status;
  const records = {};
  if (src.records && typeof src.records === "object" && !Array.isArray(src.records)) {
    for (const [k, v] of Object.entries(src.records)) {
      const n = Number(k);
      if (!Number.isInteger(n) || n < 1 || n > TOTAL_DAYS || k !== String(n)) continue;
      records[k] = normalizeRecord(v);
    }
  }

  // Enforce preview mode invariant: preview status never persists tracked course XP/records
  const effectiveRecords = status === "preview" ? {} : records;

  const days = {};
  const dayKeys = new Set([
    ...Object.keys(effectiveRecords),
    ...(src.days && typeof src.days === "object" ? Object.keys(src.days) : []),
  ]);
  for (const k of dayKeys) {
    const n = Number(k);
    if (!Number.isInteger(n) || n < 1 || n > TOTAL_DAYS || k !== String(n)) continue;
    days[k] = normalizeDayDetail(n, src.days?.[k], effectiveRecords[k]);
  }

  const metrics = deriveMetrics(effectiveRecords);
  const effectiveStatus =
    status !== "preview" && metrics.completed_days === TOTAL_DAYS ? "completed" : status;

  const rawDay = src.current?.day ?? src.day ?? 1;
  const dayMeta = sessionByDay(rawDay);
  const rawStage = src.current?.stage ?? effectiveRecords[String(dayMeta.id)]?.stage ?? 0;
  const stage = [0, 1, 2, 3].includes(Number(rawStage)) ? Number(rawStage) : 0;

  const current = {
    week: dayMeta.week,
    day: dayMeta.id,
    lesson_title: dayMeta.title,
    section:
      typeof src.current?.section === "string" && STAGE_NAMES.includes(src.current.section)
        ? src.current.section
        : STAGE_NAMES[stage],
    stage,
    last_completed_step:
      typeof src.current?.last_completed_step === "string"
        ? src.current.last_completed_step.trim().slice(0, 400)
        : base.current.last_completed_step,
    next_unfinished_step:
      typeof src.current?.next_unfinished_step === "string"
        ? src.current.next_unfinished_step.trim().slice(0, 400)
        : base.current.next_unfinished_step,
  };

  const cIn = src.continuity && typeof src.continuity === "object" ? src.continuity : {};
  const continuity = {
    accomplished: dedupeStrings(cIn.accomplished ?? base.continuity.accomplished, 40),
    understands: dedupeStrings(cIn.understands ?? base.continuity.understands, 40),
    struggled_with: dedupeStrings(cIn.struggled_with ?? [], 40),
    misconceptions_private: dedupeStrings(cIn.misconceptions_private ?? [], 40),
    blockers: dedupeStrings(cIn.blockers ?? [], 30),
    relevant_files: dedupeStrings(cIn.relevant_files ?? base.continuity.relevant_files, 30),
    env_state:
      typeof cIn.env_state === "string"
        ? cIn.env_state.trim().slice(0, 500)
        : base.continuity.env_state,
    evidence: dedupeByKey(
      Array.isArray(cIn.evidence) ? cIn.evidence.map(normalizeEvidenceItem) : [],
      (x) => `${x.day}|${x.summary}|${x.provenance}`,
      60
    ),
    next_coaching_instruction:
      typeof cIn.next_coaching_instruction === "string"
        ? cIn.next_coaching_instruction.trim().slice(0, 600)
        : base.continuity.next_coaching_instruction,
    outstanding_questions: dedupeStrings(cIn.outstanding_questions ?? [], 25),
    review_topics: dedupeStrings(cIn.review_topics ?? [], 30),
    private_notes:
      typeof cIn.private_notes === "string" ? cIn.private_notes.slice(0, 8000) : "",
  };

  const history = dedupeByKey(
    Array.isArray(src.session_history) ? src.session_history.map(normalizeSessionEntry) : [],
    (x) => x.id,
    100
  ).sort((a, b) => (a.timestamp < b.timestamp ? 1 : a.timestamp > b.timestamp ? -1 : 0));

  return {
    schema_version: SCHEMA_VERSION,
    curriculum_version: CURRICULUM_VERSION,
    revision: Number.isInteger(src.revision) && src.revision >= 0 ? src.revision : 0,
    status: effectiveStatus,
    updated_at: typeof src.updated_at === "string" ? src.updated_at : now,
    updated_by: typeof src.updated_by === "string" ? src.updated_by : actor,
    last_synced_at: typeof src.last_synced_at === "string" ? src.last_synced_at : now,
    current,
    metrics,
    records: effectiveRecords,
    days,
    continuity,
    session_history: history,
  };
}

export function validateBrowserBackup(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "Backup payload must be a JSON object." };
  }
  if (payload.v !== 2 && payload.v !== 3) {
    return { ok: false, error: "Backup must be a V2 or V3 AI Engineering Lab export (v: 2 or 3)." };
  }
  const day = Number(payload.day);
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) {
    return { ok: false, error: "Backup day must be an integer between 1 and 42." };
  }
  if (!payload.records || typeof payload.records !== "object" || Array.isArray(payload.records)) {
    return { ok: false, error: "Backup records must be an object keyed by day number." };
  }
  for (const [k, r] of Object.entries(payload.records)) {
    const n = Number(k);
    if (!Number.isInteger(n) || n < 1 || n > TOTAL_DAYS || k !== String(n)) {
      return { ok: false, error: `Invalid day key in backup: ${k}` };
    }
    if (!r || typeof r !== "object" || typeof r.note !== "string" || typeof r.pass !== "boolean" || typeof r.win !== "boolean") {
      return { ok: false, error: `Invalid record shape for Day ${k}` };
    }
  }
  return { ok: true };
}

function mergeSingleRecord(serverRec, incomingRec, dayKey, conflicts) {
  if (!serverRec) return normalizeRecord(incomingRec);
  if (!incomingRec) return normalizeRecord(serverRec);

  const s = normalizeRecord(serverRec);
  const inc = normalizeRecord(incomingRec);

  const merged = {
    pass: s.pass || inc.pass,
    win: s.win || inc.win,
    code: s.code || inc.code,
    stage: Math.max(s.stage, inc.stage),
    help: Math.max(s.help, inc.help),
    assisted: s.assisted || inc.assisted,
    retry: s.retry || inc.retry,
    note: mergeTextField(s.note, inc.note, `records.${dayKey}.note`, conflicts),
    winNote: mergeTextField(s.winNote, inc.winNote, `records.${dayKey}.winNote`, conflicts),
    retryNote: mergeTextField(s.retryNote, inc.retryNote, `records.${dayKey}.retryNote`, conflicts),
    prediction: mergeTextField(s.prediction, inc.prediction, `records.${dayKey}.prediction`, conflicts),
    source: inc.source || s.source,
    projectCheck: inc.projectCheck || s.projectCheck,
  };

  if (s.draft !== undefined && inc.draft !== undefined && s.draft !== inc.draft) {
    if (!s.draft.trim()) {
      merged.draft = inc.draft;
    } else if (!inc.draft.trim()) {
      merged.draft = s.draft;
    } else {
      conflicts.push({
        field: `records.${dayKey}.draft`,
        server: s.draft,
        incoming: inc.draft,
        resolution: "kept_incoming_preserved_server_in_conflict",
      });
      merged.draft = inc.draft;
    }
  } else if (inc.draft !== undefined) {
    merged.draft = inc.draft;
  } else if (s.draft !== undefined) {
    merged.draft = s.draft;
  }

  return normalizeRecord(merged);
}

function mergeTextField(serverVal, incomingVal, field, conflicts) {
  const sv = (serverVal || "").trim();
  const iv = (incomingVal || "").trim();
  if (!sv) return incomingVal || "";
  if (!iv || sv === iv) return serverVal || "";
  if (iv.includes(sv)) return incomingVal;
  if (sv.includes(iv)) return serverVal;
  conflicts.push({
    field,
    server: sv,
    incoming: iv,
    resolution: "combined_without_loss",
  });
  return `${sv}\n---\n${iv}`;
}

export function mergeStates(serverRaw, incomingRaw, { actor = "merge", now = nowIso() } = {}) {
  const server = normalizeState(serverRaw, { actor: serverRaw?.updated_by || "server", now });
  const incoming = normalizeState(incomingRaw, { actor, now });
  const conflicts = [];

  // Status progression: never revert active/paused/completed back to preview during merge
  const statusRank = { preview: 0, active: 1, paused: 1, completed: 2 };
  const mergedStatus =
    statusRank[incoming.status] >= statusRank[server.status] ? incoming.status : server.status;

  const mergedRecords = {};
  const allRecordKeys = new Set([
    ...Object.keys(server.records),
    ...Object.keys(incoming.records),
  ]);
  for (const k of allRecordKeys) {
    mergedRecords[k] = mergeSingleRecord(server.records[k], incoming.records[k], k, conflicts);
  }

  const mergedDays = {};
  const allDayKeys = new Set([
    ...Object.keys(server.days),
    ...Object.keys(incoming.days),
    ...Object.keys(mergedRecords),
  ]);
  for (const k of allDayKeys) {
    const sd = server.days[k] || blankDayDetail();
    const id = incoming.days[k] || blankDayDetail();
    mergedDays[k] = normalizeDayDetail(
      Number(k),
      {
        objectives: [...sd.objectives, ...id.objectives],
        concepts_introduced: [...sd.concepts_introduced, ...id.concepts_introduced],
        concepts_demonstrated: [...sd.concepts_demonstrated, ...id.concepts_demonstrated],
        concepts_for_review: [...sd.concepts_for_review, ...id.concepts_for_review],
        first_win_done: sd.first_win_done || id.first_win_done,
        coding_done: sd.coding_done || id.coding_done,
        project_done: sd.project_done || id.project_done,
        verification_done: sd.verification_done || id.verification_done,
        independent_challenge_status:
          id.independent_challenge_status !== "not_applicable" && id.independent_challenge_status !== "pending"
            ? id.independent_challenge_status
            : sd.independent_challenge_status,
        retry_status: id.retry_status === "completed" || sd.retry_status === "completed" ? "completed" : id.retry_status || sd.retry_status,
        test_results: [...sd.test_results, ...id.test_results],
        help_level: Math.max(sd.help_level || 0, id.help_level || 0),
        hints_used: [...sd.hints_used, ...id.hints_used],
        reflections_private: mergeTextField(
          sd.reflections_private,
          id.reflections_private,
          `days.${k}.reflections_private`,
          conflicts
        ),
        time_spent_minutes:
          sd.time_spent_minutes != null && id.time_spent_minutes != null
            ? Math.max(sd.time_spent_minutes, id.time_spent_minutes)
            : id.time_spent_minutes ?? sd.time_spent_minutes,
        updated_at: now,
      },
      mergedRecords[k]
    );
  }

  // Pick more advanced current position (or incoming if same day)
  const useIncomingPos =
    incoming.current.day > server.current.day ||
    (incoming.current.day === server.current.day && incoming.current.stage >= server.current.stage);
  const pos = useIncomingPos ? incoming.current : server.current;

  const mergedContinuity = {
    accomplished: [...incoming.continuity.accomplished, ...server.continuity.accomplished],
    understands: [...incoming.continuity.understands, ...server.continuity.understands],
    struggled_with: [...incoming.continuity.struggled_with, ...server.continuity.struggled_with],
    misconceptions_private: [
      ...incoming.continuity.misconceptions_private,
      ...server.continuity.misconceptions_private,
    ],
    blockers: [...incoming.continuity.blockers, ...server.continuity.blockers],
    relevant_files: [...incoming.continuity.relevant_files, ...server.continuity.relevant_files],
    env_state: incoming.continuity.env_state || server.continuity.env_state,
    evidence: [...incoming.continuity.evidence, ...server.continuity.evidence],
    next_coaching_instruction:
      incoming.continuity.next_coaching_instruction || server.continuity.next_coaching_instruction,
    outstanding_questions: [
      ...incoming.continuity.outstanding_questions,
      ...server.continuity.outstanding_questions,
    ],
    review_topics: [...incoming.continuity.review_topics, ...server.continuity.review_topics],
    private_notes: mergeTextField(
      server.continuity.private_notes,
      incoming.continuity.private_notes,
      "continuity.private_notes",
      conflicts
    ),
  };

  const merged = normalizeState(
    {
      ...server,
      status: mergedStatus,
      updated_at: now,
      updated_by: actor,
      last_synced_at: now,
      current: {
        ...pos,
        last_completed_step:
          incoming.current.last_completed_step || server.current.last_completed_step,
        next_unfinished_step:
          incoming.current.next_unfinished_step || server.current.next_unfinished_step,
      },
      records: mergedRecords,
      days: mergedDays,
      continuity: mergedContinuity,
      session_history: [...incoming.session_history, ...server.session_history],
    },
    { actor, now }
  );

  return { merged, conflicts };
}

export function migrateBackupIntoState(serverRaw, backupPayload, { actor = "migration", now = nowIso() } = {}) {
  const check = validateBrowserBackup(backupPayload);
  if (!check.ok) {
    return { ok: false, error: check.error };
  }

  const incomingFromBackup = {
    status: "active",
    current: {
      day: Number(backupPayload.day),
      stage: backupPayload.records?.[String(backupPayload.day)]?.stage ?? 0,
    },
    records: backupPayload.records,
    continuity: {
      accomplished: [
        `Migrated V${backupPayload.v} browser backup safely without duplicating XP or badges.`,
      ],
    },
    session_history: [
      {
        id: `migration-v${backupPayload.v}-${Object.keys(backupPayload.records).sort().join("-")}-${deriveMetrics(backupPayload.records).total_xp}`,
        timestamp: now,
        source: "migration",
        day: Number(backupPayload.day),
        summary: `Imported V${backupPayload.v} browser backup (${Object.keys(backupPayload.records).length} day record(s)).`,
        accomplished: [],
        evidence: [],
        help_level: 0,
        next_step: "",
      },
    ],
  };

  const { merged, conflicts } = mergeStates(serverRaw, incomingFromBackup, { actor, now });
  return { ok: true, merged, conflicts };
}

export function toBrowserV3State(canonicalState) {
  const state = normalizeState(canonicalState);
  return {
    v: 3,
    day: state.current.day,
    records: state.records,
  };
}
