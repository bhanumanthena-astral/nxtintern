import { createPersisted } from "./persisted";
import {
  ENGINES_SEED, ROSTER_SEED, COUPONS_SEED, RUN_LOGS, type Source, type Schedule, type AutoCloseRule, type RunLog, type QueueItem,
  ACCOUNTS_SEED, ACTIVITY_SEED, AUDIT_SEED, AUTOCLOSE_SEED, COLLEGES_SEED, QUEUE_SEED, SCHEDULES_SEED, SOURCES_SEED, TEMPLATES_SEED,
  type ActivityEntry, type AuditEntry, type Parsed,
} from "./seed";

export const queueStore = createPersisted("ni-queue-v3", QUEUE_SEED);
export const activityStore = createPersisted("ni-activity-v3", ACTIVITY_SEED);
export const collegesStore = createPersisted("ni-colleges-v5", COLLEGES_SEED);
export const accountsStore = createPersisted("ni-accounts-v2", ACCOUNTS_SEED);
const ENGINE_FOR: Record<string, string> = { s1: "e-pplx", s7: "e-pplx", s8: "e-feed" };
export const sourcesStore = createPersisted<Source[]>("ni-sources-v3", SOURCES_SEED.map((x) => ({ ...x, engineId: ENGINE_FOR[x.id] ?? "e-py", trust: "queue", dedupe: "title+org",
  config: ENGINE_FOR[x.id] === "e-pplx" ? { model: "sonar-pro", recency: "week", prompt: `New ${x.category === "Mixed" ? "internships, hackathons and contests" : x.category.toLowerCase() + "s"} for Indian college students listed on ${x.url}. Return title, organiser, deadline, eligibility, stipend or prize, apply link.` } : { selectors: ".listing-card", linkPattern: "/(internship|hackathon|competition)s?/", maxPages: 5, renderJs: x.id === "s3" } })));
export const enginesStore = createPersisted("ni-engines", ENGINES_SEED);
export const rosterStore = createPersisted("ni-roster-v2", ROSTER_SEED);
export const couponsStore = createPersisted("ni-coupons", COUPONS_SEED);
export const runLogsStore = createPersisted<RunLog[]>("ni-runlogs", RUN_LOGS.map((r) => ({ ...r, engine: "Python page scraper", trigger: "Schedule" })));
/** Opportunity ids closed by auto-close rules (id -> ISO time). */
export const closedStore = createPersisted<Record<string, string>>("ni-closed", {});
export const schedulesStore = createPersisted<Schedule[]>("ni-schedules-v2", SCHEDULES_SEED.map((j, i) => ({ ...j, sourceIds: [["s1", "s2", "s7"], ["s3", "s4", "s5", "s6"], ["s8"]][i] ?? [], engineId: undefined, kind: j.everyHrs >= 168 ? "weekly" : "hours", at: "06:00", weekday: "Monday", quiet: "00:00-05:00", retries: 2, retryWaitMin: 15, lastRun: new Date(Date.now() - j.everyHrs * 1800000).toISOString() })));
export const autoCloseStore = createPersisted<AutoCloseRule[]>("ni-autoclose-v2", [
  ...AUTOCLOSE_SEED.map((r, i) => ({ ...r, kind: (["deadline", "dead-link", "stale"] as const)[i]!, param: [0, 2, 30][i]! })),
  { id: "ac4", name: "Close when page says closed", description: "Close if the posting page shows 'applications closed' or similar.", enabled: true, closedLast7d: 6, kind: "closed-text", param: 1 },
]);
export const auditStore = createPersisted("ni-audit", AUDIT_SEED);
export const templatesStore = createPersisted("ni-templates", TEMPLATES_SEED);
export const manualStore = createPersisted<(Parsed & { id: string; createdAt: string })[]>("ni-manual", []);

export type NoticeKind = "Urgent" | "Internships" | "Events" | "General";
export interface Notice { audience?: string; by?: string; id: string; kind: NoticeKind; title: string; body: string; at: string; pinned?: boolean; opportunityId?: string }
// Seeded times are fixed ISO strings: computing them at module load makes the
// server-rendered HTML and the browser render disagree (hydration mismatch).
export const NOTICES_SEED: Notice[] = [
  { id: "d1", kind: "Urgent", title: "C-DOT internship closes tonight", body: "Up to ₹50,000 a month at C-DOT Delhi/Bengaluru. Applications close 11:59 PM IST today.", at: "2026-11-30T03:30:00.000Z", pinned: true, opportunityId: "cdot-intern" },
  { id: "d2", kind: "Internships", title: "Visa and FamPay interns: apply this week", body: "Two Bengaluru software internships close in under a week. Resume shortlisting has started.", at: "2026-11-29T13:30:00.000Z", opportunityId: "visa-swe" },
  { id: "d3", kind: "Events", title: "TCS CodeVita Round 1 on 11 Dec", body: "Register before 10 Dec. The placement cell runs a practice session on Friday, 3 PM, Block A.", at: "2026-11-28T09:30:00.000Z", opportunityId: "codevita" },
  { id: "d4", kind: "General", title: "AI Agents Hackathon: form teams of 2–4", body: "Free national hackathon, build week 18–25 Dec. Inter-college teams allowed.", at: "2026-11-27T10:30:00.000Z", opportunityId: "learningpanda" },
  { id: "d5", kind: "Internships", title: "Resume review drive for 3rd years", body: "Upload your latest resume to My Story by Wednesday; the placement team reviews it before winter hiring.", at: "2026-11-26T16:30:00.000Z" },
];
export const noticesStore = createPersisted("ni-notices-v3", NOTICES_SEED);

export const CURRENT_VALIDATOR = "Priya Menon";
const uid = () => Math.random().toString(36).slice(2, 9);

export function audit(actor: string, role: string, action: string, target: string) {
  auditStore.set((s) => [{ id: uid(), actor, role, action, target, at: new Date().toISOString() } satisfies AuditEntry, ...s]);
}
export const adminAudit = (action: string, target: string) => audit("Super Admin", "Super Admin", action, target);

function logActivity(action: ActivityEntry["action"], itemTitle: string, reason?: string, extra: Partial<ActivityEntry> = {}) {
  activityStore.set((s) => [{ id: uid(), who: CURRENT_VALIDATOR, action, itemTitle, at: new Date().toISOString(), reason, ...extra }, ...s]);
  const label = action === "rejected" ? `Rejected (${reason})` : action === "approved" ? "Approved" : "Edited fields";
  audit(CURRENT_VALIDATOR, "Validator", label, itemTitle);
}

type Decision = "approved" | "rejected";
function decide(id: string, status: Decision, patch: Partial<QueueItem>, reason?: string, secs?: number) {
  const item = queueStore.get().find((i) => i.id === id);
  if (!item) return;
  queueStore.set((q) => q.map((i) => (i.id === id ? { ...i, ...patch, status, reviewer: CURRENT_VALIDATOR, reviewedAt: new Date().toISOString() } : i)));
  logActivity(status, patch.parsed?.title ?? item.parsed.title, reason, { itemId: id, prevStatus: item.status, secs });
}

export const validatorActions = {
  /** Save edits without deciding; a pending item moves to "Needs fixing" (draft). */
  save(id: string, parsed: Parsed) {
    queueStore.set((q) => q.map((i) => (i.id === id ? { ...i, parsed, status: i.status === "pending" ? "draft" : i.status } : i)));
    logActivity("edited", parsed.title, undefined, { itemId: id });
  },
  approve(id: string, parsed: Parsed, secs?: number) { decide(id, "approved", { parsed, reason: undefined, note: undefined }, undefined, secs); },
  reject(id: string, reason: string, note = "", secs?: number) { decide(id, "rejected", { reason, note: note || undefined }, reason, secs); },
  bulkApprove(ids: string[]) { ids.forEach((id) => { const i = queueStore.get().find((x) => x.id === id); if (i) decide(id, "approved", { parsed: i.parsed }); }); },
  bulkReject(ids: string[], reason: string) { ids.forEach((id) => decide(id, "rejected", { reason }, reason)); },
  /** Undo this validator's latest decision: item goes back to where it was. */
  undoLast() {
    const last = activityStore.get().find((a) => a.who === CURRENT_VALIDATOR && a.itemId && a.action !== "edited");
    if (!last) return null;
    queueStore.set((q) => q.map((i) => (i.id === last.itemId ? { ...i, status: last.prevStatus ?? "pending", reviewer: undefined, reviewedAt: undefined, reason: undefined, note: undefined } : i)));
    activityStore.set((s) => s.filter((a) => a.id !== last.id));
    audit(CURRENT_VALIDATOR, "Validator", "Undid decision", last.itemTitle);
    return last;
  },
};

/** Simulated scraper run: writes a run log and pushes new items into the validator queue.
 *  Every scraped item lands as "pending" — nothing reaches students until a validator approves it. */
export function simulateRun(source: Source, engineName: string, trigger = "Manual") {
  const seed = Math.floor(Math.random() * 1000);
  const failed = seed % 11 === 0;
  const found = failed ? 0 : 4 + (seed % 18); const fresh = failed ? 0 : Math.min(found, 1 + (seed % 3)); const dups = failed ? 0 : Math.floor(found / 4);
  const log: RunLog = { id: uid(), source: source.name, startedAt: new Date().toISOString(), durationSec: 15 + (seed % 90), status: failed ? "failed" : dups > 3 ? "partial" : "success", found, new: fresh, updated: found - fresh - dups, duplicates: dups, engine: engineName, trigger, error: failed ? "Timed out waiting for page (demo)" : undefined };
  runLogsStore.set((l) => [log, ...l].slice(0, 200));
  sourcesStore.set((l) => l.map((x) => (x.id === source.id ? { ...x, lastRun: log.startedAt, lastStatus: log.status, itemsLast: found } : x)));
  const cat = source.category === "Mixed" ? "Internship" : source.category;
  const items: QueueItem[] = Array.from({ length: fresh }, (_, k) => ({
    id: "q" + uid(), sourceName: source.name, sourceUrl: `${source.url.replace(/\/$/, "")}/listing-${seed}-${k}`, scrapedAt: log.startedAt, kind: "new", confidence: 0.6 + ((seed + k) % 35) / 100, status: "pending",
    raw: `${source.name} listing #${seed}-${k} found by ${engineName}.`,
    parsed: { title: `${cat} opening #${seed % 100}${k}`, company: source.name, category: cat, mode: "Remote", location: "Online", international: false, years: [], branches: [], stipend: "", deadline: new Date(Date.now() + (5 + k) * 864e5).toISOString(), applyUrl: source.url, eligibility: "Open to all students." },
  }));
  if (items.length) queueStore.set((q) => [...items, ...q]);
  adminAudit(`Ran scraper (${trigger.toLowerCase()})`, `${source.name} — ${found} found, ${fresh} new`);
  return log;
}

export function resetAllDemoData() {
  [enginesStore, rosterStore, couponsStore, runLogsStore, closedStore, queueStore, activityStore, collegesStore, accountsStore, sourcesStore, schedulesStore, autoCloseStore, auditStore, templatesStore, manualStore, noticesStore].forEach((s) => s.reset());
}
export { uid };
