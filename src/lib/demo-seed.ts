// Presentation demo: one believable student journey across every My Apps stage.
import type { AppStatus, State, Student } from "./store";
import { uid, type StudentStory } from "./story";

const DAY = 86400000;
/** [opportunity id, status or "saved", days since saved, days since status changed] */
export const DEMO_TRACK: [string, AppStatus | "saved", number, number][] = [
  ["cdot-intern", "saved", 2, 0], ["codevita", "saved", 3, 0], ["paypal-swe", "saved", 4, 0], ["learningpanda", "saved", 1, 0],
  ["hack4hack-ml", "applied", 3, 1], ["lseg-aiml", "applied", 5, 3], ["ea-swe", "applied", 6, 4], ["capone-ba", "applied", 14, 10],
  ["visa-swe", "shortlisted", 11, 6], ["cme-sre", "shortlisted", 8, 2],
  ["fampay-backend", "interview", 5, 1], ["amazon-students", "interview", 20, 3],
  ["razorpay-ai", "offer", 30, 2],
  ["mondelez-tech", "rejected", 6, 5],
];
export const DEMO_STUDENT: Student = {
  email: "riya.sharma@srmap.edu.in", name: "Riya Sharma", college: "SRM University", branch: "Computer Science", year: 3, semester: 5,
  mobile: "+91 98480 21734", interests: ["Software development", "AI and machine learning", "Data science"], batch: "CSE-A 2027",
};

export function demoTracking(student: Student | null, now = Date.now()): Partial<State> {
  const ago = (d: number) => new Date(now - d * DAY - 3 * 3600000).toISOString();
  const saved = DEMO_TRACK.map(([id]) => id);
  const savedAt = Object.fromEntries(DEMO_TRACK.map(([id, , s]) => [id, ago(s)]));
  const tracked = DEMO_TRACK.filter(([, st]) => st !== "saved");
  const appStatus = Object.fromEntries(tracked.map(([id, st]) => [id, st as AppStatus]));
  const statusAt = Object.fromEntries(tracked.map(([id, , , c]) => [id, ago(c)]));
  const clicks = student ? tracked.map(([id, , s]) => ({ opportunityId: id, email: student.email, college: student.college, branch: student.branch, year: student.year, at: ago(Math.max(0, s - 1)) })) : [];
  return { saved, savedAt, appStatus, statusAt, clicks, followed: ["Visa", "Qualcomm", "Google"], demoV2: true, demoPicks: true };
}

/** About 85% ready: transcript and college ID still missing so the "Next" hint shows. */
export function showcaseStory(s: Student): StudentStory {
  const at = new Date(Date.now() - 9 * DAY).toISOString();
  const first = s.name.split(" ")[0] || "Riya";
  return {
    personal: { dob: "2005-06-21", gender: "Female", city: "Vijayawada", rollNo: "AP23110010417" },
    summary: "Third-year CSE student at SRM University who builds full-stack and ML projects. Won two hackathons, interned with the college's research lab, and wants a backend or AI engineering internship for summer 2027.",
    skills: ["Python", "Java", "React", "Node.js", "SQL", "PyTorch", "Docker", "Git"],
    education: [
      { id: uid(), level: "Degree", institution: s.college, course: `B.Tech ${s.branch}`, score: "9.12 CGPA", startYear: "2023", endYear: "2027" },
      { id: uid(), level: "Class 12", institution: "Sri Chaitanya Junior College, Vijayawada", course: "MPC", score: "96.4%", startYear: "2021", endYear: "2023" },
      { id: uid(), level: "Class 10", institution: "Kendriya Vidyalaya No. 1, Vijayawada", course: "CBSE", score: "94.6%", startYear: "2020", endYear: "2021" },
    ],
    experience: [
      { id: uid(), role: "Research intern, NLP lab", org: "SRM University", start: "May 2026", end: "Jul 2026", summary: "Fine-tuned a Telugu–English translation model; improved BLEU by 3.1 points on the lab benchmark." },
      { id: uid(), role: "Web lead", org: "Infinitus tech fest", start: "Aug 2025", end: "Feb 2026", summary: "Led a 5-person team that shipped the fest site and registrations for 4,000+ visitors." },
    ],
    projects: [
      { id: uid(), title: "KisanMitra – crop price predictor", link: "https://github.com/riyasharma-dev/kisanmitra", summary: "LSTM model on Agmarknet data with a WhatsApp bot that sends weekly price forecasts to farmers." },
      { id: uid(), title: "CampusQ – canteen queue app", link: "https://github.com/riyasharma-dev/campusq", summary: "React + Node app with live order tokens; used by 1,200 students in its first month." },
      { id: uid(), title: "Resume parser API", link: "", summary: "FastAPI service that extracts skills and education from PDF resumes using spaCy." },
    ],
    achievements: [
      { id: uid(), title: "Winner, Smart India Hackathon internal round", issuer: "SRM University", year: "2025" },
      { id: uid(), title: "Top 4%, Codeforces (Specialist, 1512)", issuer: "Codeforces", year: "2026" },
    ],
    links: { linkedin: "https://www.linkedin.com/in/riyasharma-dev", github: "https://github.com/riyasharma-dev", website: "" },
    documents: [
      { id: uid(), kind: "resume", name: `${first}_Sharma_Resume_2026.pdf`, uploadedAt: at },
      { id: uid(), kind: "certificate", name: "SIH_Internal_Winner.pdf", uploadedAt: at },
    ],
  };
}
