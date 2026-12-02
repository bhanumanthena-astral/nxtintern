import { describe, expect, it } from "vitest";
import { DEMO_STUDENT, DEMO_TRACK, demoTracking, showcaseStory } from "@/lib/demo-seed";
import { getOpportunity, OPPORTUNITIES } from "@/lib/data";
import { storyCompleteness, basicsMissing } from "@/lib/story";
import { seedStudents } from "@/lib/institution";

describe("presentation demo data", () => {
  it("every demo application points to a real listing", () => {
    DEMO_TRACK.forEach(([id]) => expect(getOpportunity(id), id).toBeTruthy());
  });
  it("My Apps covers every stage", () => {
    const st = Object.values(demoTracking(DEMO_STUDENT).appStatus ?? {});
    for (const s of ["applied", "shortlisted", "interview", "offer", "rejected"]) expect(st).toContain(s);
  });
  it("demo student can apply without the profile gate and is not 100% complete", () => {
    const story = showcaseStory(DEMO_STUDENT);
    expect(basicsMissing(story, DEMO_STUDENT)).toEqual([]);
    expect(storyCompleteness(story, DEMO_STUDENT)).toBe(85);
  });
  it("no listing uses a placeholder apply link", () => {
    expect(OPPORTUNITIES.filter((o) => /example\.com/.test(o.applyUrl))).toEqual([]);
  });
  it("SRM seed has 6,146 students so the total with the demo student is 6,147", () => {
    expect(seedStudents(["a", "b", "c"]).length).toBe(6146);
  });
});
