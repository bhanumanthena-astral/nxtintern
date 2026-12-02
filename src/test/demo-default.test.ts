import { beforeEach, describe, expect, it, vi } from "vitest";
import { storyCompleteness } from "@/lib/story";

const KEY = "nextintern-student";

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});

describe("default presentation student", () => {
  it("loads Riya with 14 tracked roles and an 85% story without reset or visiting Home", async () => {
    const { getState } = await import("@/lib/store");
    const state = getState();
    expect(state.student?.name).toBe("Riya Sharma");
    expect(state.student?.college).toBe("SRM University");
    expect(state.saved).toHaveLength(14);
    expect(Object.values(state.appStatus).filter((status) => status === "interview")).toHaveLength(2);
    if (!state.story || !state.student) throw new Error("Missing default student story");
    expect(storyCompleteness(state.story, state.student)).toBe(85);
    expect(JSON.parse(localStorage.getItem(KEY) ?? "{}").student.name).toBe("Riya Sharma");
  });

  it("migrates an older partially filled demo once", async () => {
    localStorage.setItem(KEY, JSON.stringify({ student: { name: "Student", college: "SRM University AP" }, saved: [], demoV2: true, story: {} }));
    const { getState } = await import("@/lib/store");
    expect(getState().student?.name).toBe("Riya Sharma");
    expect(getState().saved).toHaveLength(14);
    expect(getState().story?.education).toHaveLength(3);
  });

  it("preserves profile and application edits when the store reloads", async () => {
    const { getState, actions } = await import("@/lib/store");
    getState();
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
    getState();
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