import { describe, expect, it } from "vitest";
import { INTERESTS, OPPORTUNITIES } from "@/lib/data";
import { DEMO_STUDENT } from "@/lib/demo-seed";
import { isLiveId, visibleTo } from "@/lib/live-opps";
import { forOpportunities } from "@/lib/notices";
import { basicsMissing } from "@/lib/story";
import { VERIFIED_STORY, VERIFIED_STUDENT } from "@/lib/verified-account";
import { CHECKED_OPPORTUNITIES } from "@/lib/verified-opps";

const THIRD_PARTY = /unstop|internshala|naukri|linkedin|indeed|devfolio|hackerearth|hack2skill|elitmus|foundit|glassdoor|wellfound|mastryhub|dare2compete/i;

describe("company-checked listings", () => {
  it("show only to their own login", () => {
    expect(CHECKED_OPPORTUNITIES.every((o) => visibleTo(o, VERIFIED_STUDENT))).toBe(true);
    expect(CHECKED_OPPORTUNITIES.some((o) => visibleTo(o, DEMO_STUDENT) || visibleTo(o, null))).toBe(false);
  });
  it("are the only listings that login sees", () => {
    expect(OPPORTUNITIES.some((o) => visibleTo(o, VERIFIED_STUDENT))).toBe(false);
    expect(OPPORTUNITIES.every((o) => visibleTo(o, DEMO_STUDENT))).toBe(true);
  });
  it("have every mandatory field filled", () => {
    for (const o of CHECKED_OPPORTUNITIES) {
      for (const k of ["title", "company", "category", "status", "mode", "location", "eligibility", "howToApply"] as const) expect(o[k], `${o.id} ${k}`).toBeTruthy();
      expect(o.description.length, o.id).toBeGreaterThanOrEqual(40);
      expect(Number.isNaN(Date.parse(o.deadline ?? "")), o.id).toBe(false);
      expect(Date.parse(o.postedAt), o.id).toBeLessThan(Date.parse(o.deadline!));
      expect((o.interests ?? []).every((i) => INTERESTS.includes(i)), o.id).toBe(true);
    }
  });
  it("use unique https links and never a third-party job board", () => {
    expect(new Set(CHECKED_OPPORTUNITIES.map((o) => o.id)).size).toBe(CHECKED_OPPORTUNITIES.length);
    expect(new Set(CHECKED_OPPORTUNITIES.map((o) => o.applyUrl)).size).toBe(CHECKED_OPPORTUNITIES.length);
    for (const o of CHECKED_OPPORTUNITIES) { expect(o.applyUrl).toMatch(/^https:\/\//); expect(new URL(o.applyUrl).hostname).not.toMatch(THIRD_PARTY); expect(isLiveId(o.id)).toBe(true); }
  });
  it("can be applied to straight away and bring no notices about hidden listings", () => {
    expect(basicsMissing(VERIFIED_STORY, VERIFIED_STUDENT)).toEqual([]);
    expect(forOpportunities([{ id: "a", opportunityId: "cdot-intern" }, { id: "b" }] as never, CHECKED_OPPORTUNITIES).map((n) => n.id)).toEqual(["b"]);
  });
});
