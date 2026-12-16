// The one login that sees only listings checked on the company's own site.
import type { Student } from "./store";
import { EMPTY_STORY, type StudentStory } from "./story";

export const VERIFIED_STUDENT: Student = {
  email: "nxtintern@gmail.com", name: "NxtIntern Student", college: "NextIntern University", branch: "Computer Science", year: 3, semester: 5,
  mobile: "+91 90000 00000", interests: ["Software development", "AI and machine learning", "Data science"],
};
export const VERIFIED_STORY: StudentStory = { ...EMPTY_STORY, personal: { ...EMPTY_STORY.personal, city: "Hyderabad" } };
/** PBKDF2 output of passwordVerifier() in AuthSheet, so the password itself is not in the code. */
export const VERIFIED_VERIFIER = "f1c02aed9cadd993fa79ed744d5774b84cc6399044c4af00d0eb96fa92ac6f39";
