import { useSyncExternalStore } from "react";
import type { StudentStory } from "@/lib/story";
import { DEMO_STUDENT, demoTracking, showcaseStory } from "@/lib/demo-seed";

export interface Student {
  email: string;
  name: string;
  college: string;
  branch: string;
  year: number;
  semester: number;
  mobile: string;
  interests?: string[];
  resumeName?: string;
  /** Named group from the college's student email list, e.g. "CSE-A 2027". */
  batch?: string;
}
export interface DigestPrefs { email: boolean; whatsapp: boolean; frequency: "daily" | "weekly" }
export interface ApplyClick { opportunityId: string; email: string; college: string; branch: string; year: number; at: string }
interface StoredProfile { student: Student; story?: StudentStory }
interface LocalAccount extends StoredProfile { verifier: string }

export interface State {
  student: Student | null;
  demoProfile?: StoredProfile;
  localAccounts?: LocalAccount[];
  saved: string[];
  followed: string[];
  clicks: ApplyClick[];
  digest: DigestPrefs;
  savedAt: Record<string, string>;
  appStatus: Record<string, AppStatus>;
  statusAt: Record<string, string>;
  lastVisit: number;
  noticeRead: string[];
  noticeOpen: boolean;
  demoPicks: boolean;
  visitDays: string[];
  nudgeSnooze?: Record<string, string>;
  prepDone?: Record<string, string[]>;
  story?: StudentStory;
  demoV2?: boolean;
  demoDefaultVersion?: number;
}
export type AppStatus = "applied" | "not-yet" | "shortlisted" | "interview" | "offer" | "rejected";

const KEY = "nextintern-student";
const DEMO_DEFAULT_VERSION = 3;
const PREVIOUS_DEMO_EMAIL = "riya.sharma@srmap.edu.in";
const initial: State = { student: null, saved: [], followed: [], clicks: [], digest: { email: true, whatsapp: false, frequency: "weekly" }, savedAt: {}, appStatus: {}, statusAt: {}, lastVisit: 0, noticeRead: [], noticeOpen: true, demoPicks: false, visitDays: [] };
let state: State = initial;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { const raw = localStorage.getItem(KEY); if (raw) state = { ...initial, ...JSON.parse(raw.replaceAll("SRM University AP", "SRM University")) }; } catch {}
  if (state.demoDefaultVersion === DEMO_DEFAULT_VERSION) return;

  if (state.demoDefaultVersion === 1 || state.demoDefaultVersion === 2) {
    const updateEmail = <T extends { email: string }>(entry: T): T =>
      entry.email === PREVIOUS_DEMO_EMAIL ? { ...entry, email: DEMO_STUDENT.email } : entry;
    state = {
      ...state,
      student: state.student && updateEmail(state.student),
      demoProfile: state.demoProfile && { ...state.demoProfile, student: updateEmail(state.demoProfile.student) },
      clicks: state.clicks.map(updateEmail),
    };
    // The previous demo opened with Riya already signed in.
    if (state.demoDefaultVersion === 1 && state.student?.email === DEMO_STUDENT.email) {
      state = { ...state, student: null, demoProfile: { student: state.student, story: state.story } };
    }
  } else {
    const student = { ...DEMO_STUDENT };
    state = { ...initial, ...demoTracking(student), demoProfile: { student, story: showcaseStory(student) } };
  }

  state = { ...state, demoDefaultVersion: DEMO_DEFAULT_VERSION };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}
function set(next: Partial<State>) {
  state = { ...state, ...next };
  localStorage.setItem(KEY, JSON.stringify(state));
  subs.forEach((f) => f());
}

export function useStore() {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => subs.delete(cb); },
    () => { load(); return state; },
    () => initial,
  );
}
export function getState() { load(); return state; }
export function useHydrated() {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
export const actions = {
  login: (student: Student, story?: StudentStory, verifier?: string) => set({
    student,
    ...(story ? { story } : {}),
    ...(verifier ? { localAccounts: [...(state.localAccounts ?? []), { student, story, verifier }] } : {}),
  }),
  logout: () => {
    const { student, story, localAccounts } = state;
    if (!student) return;
    const profile = { student, story };
    set({
      student: null,
      ...(student.email === DEMO_STUDENT.email ? { demoProfile: profile } : {
        localAccounts: localAccounts?.map((account) => account.student.email === student.email ? { ...account, ...profile } : account),
      }),
    });
  },
  updateProfile: (p: Partial<Student>) => state.student && set({ student: { ...state.student, ...p } }),
  toggleSave: (id: string) => set({ saved: toggle(state.saved, id), savedAt: { ...state.savedAt, [id]: new Date().toISOString() } }),
  setStatus: (ids: string[], status: AppStatus | null) => {
    const next = { ...state.appStatus };
    const at = { ...(state.statusAt ?? {}) };
    ids.forEach((id) => { if (status) { next[id] = status; at[id] = new Date().toISOString(); } else { delete next[id]; delete at[id]; } });
    set({ appStatus: next, statusAt: at });
  },
  /** Demo only: pretend the student saved two items 5 days ago so the check-in shows. */
  seedPicks: (ids: string[]) => {
    if (state.demoPicks) return;
    const at = new Date(Date.now() - 5 * 86400000).toISOString();
    set({ demoPicks: true, saved: [...new Set([...state.saved, ...ids])], savedAt: { ...state.savedAt, ...Object.fromEntries(ids.map((i) => [i, at])) } });
  },
  /** Presentation demo: fills My Apps once per browser with a journey across every stage. */
  seedDemo: () => {
    if (state.demoV2) return;
    set({ ...demoTracking(state.student), ...(state.story || !state.student ? {} : { story: showcaseStory(state.student) }) });
  },
  /** Puts the demo back to the starting point: Riya at SRM University with a full My Apps board. */
  resetDemo: () => {
    const student = { ...DEMO_STUDENT };
    set({ student, ...demoTracking(student), story: showcaseStory(student), demoDefaultVersion: DEMO_DEFAULT_VERSION, noticeRead: [], nudgeSnooze: {}, prepDone: {} });
  },
  touchVisit: () => {
    const prev = state.lastVisit;
    const day = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    set({ lastVisit: Date.now(), visitDays: [...new Set([...(state.visitDays ?? []), day])].slice(-30) });
    return prev;
  },
  readNotice: (id: string) => !state.noticeRead.includes(id) && set({ noticeRead: [...state.noticeRead, id] }),
  setNoticeOpen: (v: boolean) => set({ noticeOpen: v }),
  snoozeNudge: (id: string, days: number) => set({ nudgeSnooze: { ...(state.nudgeSnooze ?? {}), [id]: new Date(Date.now() + days * 86400000).toISOString() } }),
  togglePrep: (id: string, key: string) => { const cur = state.prepDone?.[id] ?? []; set({ prepDone: { ...(state.prepDone ?? {}), [id]: toggle(cur, key) } }); },
  setStory: (st: StudentStory) => set({ story: st }),
  toggleFollow: (company: string) => set({ followed: toggle(state.followed, company) }),
  setDigest: (d: Partial<DigestPrefs>) => set({ digest: { ...state.digest, ...d } }),
  logApply: (opportunityId: string) => {
    const s = state.student;
    if (!s) return;
    set({ clicks: [...state.clicks, { opportunityId, email: s.email, college: s.college, branch: s.branch, year: s.year, at: new Date().toISOString() }] });
  },
};
