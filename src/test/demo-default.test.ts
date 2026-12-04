import { beforeEach, describe, expect, it, vi } from "vitest";
import { storyCompleteness } from "@/lib/story";

const KEY = "nextintern-student";

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});

describe("default presentation student", () => {
  it("starts signed out with Riya’s presentation data ready for login", async () => {
    const { getState } = await import("@/lib/store");
    const state = getState();
    expect(state.student).toBeNull();
    expect(state.demoProfile?.student.name).toBe("Riya Sharma");
    expect(state.demoProfile?.student.college).toBe("SRM University");
    expect(state.saved).toHaveLength(14);
    expect(Object.values(state.appStatus).filter((status) => status === "interview")).toHaveLength(2);
    const profile = state.demoProfile;
    if (!profile?.story) throw new Error("Missing default student story");
    expect(storyCompleteness(profile.story, profile.student)).toBe(85);
    expect(JSON.parse(localStorage.getItem(KEY) ?? "{}").student).toBeNull();
  });

  it("migrates an older partially filled demo once", async () => {
    localStorage.setItem(KEY, JSON.stringify({ student: { name: "Student", college: "SRM University AP" }, saved: [], demoV2: true, story: {} }));
    const { getState } = await import("@/lib/store");
    expect(getState().student).toBeNull();
    expect(getState().saved).toHaveLength(14);
    expect(getState().demoProfile?.story?.education).toHaveLength(3);
  });

  it("signs out the previously automatic demo session and keeps its edits", async () => {
    const { DEMO_STUDENT } = await import("@/lib/demo-seed");
    localStorage.setItem(KEY, JSON.stringify({
      demoDefaultVersion: 1,
      student: { ...DEMO_STUDENT, email: "riya.sharma@srmap.edu.in", mobile: "+91 90000 12345" },
      appStatus: { "visa-swe": "offer" },
    }));
    const { getState } = await import("@/lib/store");
    expect(getState().student).toBeNull();
    expect(getState().demoProfile?.student.email).toBe(DEMO_STUDENT.email);
    expect(getState().demoProfile?.student.mobile).toBe("+91 90000 12345");
    expect(getState().appStatus["visa-swe"]).toBe("offer");
  });

  it("preserves profile and application edits when the store reloads", async () => {
    const { getState, actions } = await import("@/lib/store");
    const profile = getState().demoProfile!;
    actions.login(profile.student, profile.story);
    actions.updateProfile({ mobile: "+91 90000 12345" });
    actions.setStatus(["visa-swe"], "offer");
    actions.toggleSave("cdot-intern");
    vi.resetModules();
    const reloaded = await import("@/lib/store");
    expect(reloaded.getState().student?.mobile).toBe("+91 90000 12345");
    expect(reloaded.getState().appStatus["visa-swe"]).toBe("offer");
    expect(reloaded.getState().saved).not.toContain("cdot-intern");
  });

  it("preserves an explicit logout across reloads", async () => {
    const { getState, actions } = await import("@/lib/store");
    const profile = getState().demoProfile!;
    actions.login(profile.student, profile.story);
    actions.logout();
    vi.resetModules();
    const reloaded = await import("@/lib/store");
    expect(reloaded.getState().student).toBeNull();
  });

  it("keeps Reset demo optional and restores the same full default", async () => {
    const { getState, actions } = await import("@/lib/store");
    getState();
    actions.setStatus(["visa-swe"], "offer");
    actions.resetDemo();
    expect(getState().appStatus["visa-swe"]).toBe("shortlisted");
    expect(getState().saved).toHaveLength(14);
    expect(getState().student?.name).toBe("Riya Sharma");
  });
});
