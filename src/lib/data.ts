export type Category = "Internship" | "Hackathon" | "Coding contest" | "Competition" | "Event";
export type Status = "Open now" | "Opening soon" | "Always open";
export type Mode = "Remote" | "On-site" | "Hybrid";

export interface Opportunity {
  id: string;
  title: string;
  company: string;
  category: Category;
  status: Status;
  mode: Mode;
  location: string;
  international: boolean;
  years: number[]; // empty = open to all
  branches: string[]; // empty = all
  stipend?: string;
  deadline?: string; // ISO
  postedAt: string; // ISO
  opensAt?: string;
  description: string;
  eligibility: string;
  howToApply: string;
  applyUrl: string;
  interests?: string[];
  /** Set on targeted manual postings; absent = everyone. */
  audience?: { college: string; batches: string[] };
  /** Set on listings that only one login may see (its email). */
  account?: string;
  duration?: string;
  teamSize?: string;
  documents?: string[];
  fee?: string;
  eventDate?: string;
}

/** Study stage: 0 = before college, 1-4 = college year, 5 = after college (graduated). */
export const STAGES = [0, 1, 2, 3, 4, 5] as const;
export const stageLabel = (y: number) => (y === 0 ? "Before college" : y === 5 ? "After college" : `Year ${y}`);
export const CATEGORIES: Category[] = ["Internship", "Hackathon", "Coding contest", "Competition", "Event"];
export const MODES: Mode[] = ["Remote", "On-site", "Hybrid"];
export const BRANCHES = ["Computer Science", "Electronics", "Mechanical", "Civil", "Electrical", "Information Technology", "Chemical", "Business"];
export const COLLEGES = [
  "NextIntern University",
  "IIT Madras",
  "NIT Trichy",
  "BITS Pilani",
  "VIT Vellore",
  "Anna University",
  "PSG College of Technology",
  "SRM Institute of Science and Technology",
];

const DAY = 86400000;
const base = new Date();
base.setUTCHours(18, 29, 0, 0); // 11:59 PM IST
const d = (days: number) => new Date(base.getTime() + days * DAY).toISOString();

// Live demo listings (checked 30 Nov 2026). Deadlines are day offsets from today in IST so the board stays current.
const SW = ["Software development"], AI = ["AI and machine learning", "Data science"];
const CS = ["Computer Science", "Information Technology"], CSE = ["Computer Science", "Information Technology", "Electronics"];
export const OPPORTUNITIES: Opportunity[] = [
  // ---- Closing today ----
  { id: "cdot-intern", title: "C-DOT Research Internship", company: "C-DOT (Dept. of Telecommunications)", category: "Internship", status: "Open now", mode: "On-site", location: "New Delhi / Bengaluru", international: false, years: [2, 3, 4], branches: ["Computer Science", "Electronics", "Electrical", "Information Technology"], stipend: "₹50,000 / month", deadline: d(0), postedAt: d(-7), duration: "Up to 6 months", description: "Work inside India's telecom R&D centre on 5G/6G, network security, software and emerging technology projects alongside C-DOT scientists.", eligibility: "Engineering and technology students (B.E./B.Tech/M.Tech) in CS, IT, ECE or EEE. Stipend up to ₹50,000 a month depending on category.", howToApply: "Open the internship notice on cdot.in. Fill the online form and upload your resume and college ID. Applications close 30 November.", applyUrl: "https://www.cdot.in/", interests: ["Electronics and VLSI", "Research", "Software development"] },
  { id: "spectov-snh", title: "SpectoV National Hackathon (SNH 26)", company: "SpectoV", category: "Hackathon", status: "Open now", mode: "Remote", location: "Online", international: false, years: [], branches: [], stipend: "₹5,50,000 prize", fee: "₹149", deadline: d(0), postedAt: d(-55), description: "National student hackathon across AI, App Development and Web Development tracks. Sponsored by Microsoft and AMD. Top 30 performers can move into a 6-month paid internship.", eligibility: "Students in India. Individual entry only. Limited to the first 250 registrations.", howToApply: "Register on the SNH 26 site and pay the ₹149 fee. Registration closes 30 November.", applyUrl: "https://snh.hiringspectov.com/", interests: ["AI and machine learning", "Software development"] },
  // ---- This week ----
  { id: "hack4hack-ml", title: "ML Challenge 2026 (Datathon)", company: "Hack4Hack", category: "Coding contest", status: "Open now", mode: "Remote", location: "Online", international: true, years: [], branches: [], stipend: "₹1,00,000 prize", teamSize: "1–4", deadline: d(3), postedAt: d(-23), eventDate: d(3), description: "Free online machine-learning challenge with two 24-hour rounds on real datasets and a live leaderboard. Top 5 teams share ₹1 lakh plus internship opportunities.", eligibility: "College students from any year or branch, and working professionals, from any country.", howToApply: "Register free on Hack4Hack before 3 Dec, 10 AM IST, when Round 1 starts.", applyUrl: "https://hack4hack.com/hackathons/ml-challenge-qg4o", interests: AI },
  { id: "lseg-aiml", title: "AI/ML Intern (Semester)", company: "London Stock Exchange Group", category: "Internship", status: "Open now", mode: "On-site", location: "Bengaluru", international: false, years: [3, 4], branches: CS, stipend: "Paid", deadline: d(4), postedAt: d(-7), duration: "One semester, full-time", description: "Join LSEG's Innovation & Intelligence team to build machine learning, information retrieval and generative AI solutions for real business problems.", eligibility: "Students in CS, IT, data science or related fields with Python and ML fundamentals.", howToApply: "Apply on the posting with your resume and links to ML projects or hackathon work.", applyUrl: "https://notify.careers/postings/589009a1-0330-49f0-b989-76064e8189bb", interests: AI },
  { id: "visa-swe", title: "Software Engineering Intern – Summer Program", company: "Visa", category: "Internship", status: "Open now", mode: "Hybrid", location: "Bengaluru", international: false, years: [2, 3], branches: CSE, stipend: "Paid", deadline: d(5), postedAt: d(-11), duration: "10–12 weeks", description: "Full-time summer internship in Bengaluru working on web and mobile UI, software practices, usability and accessibility, with exposure to Visa leaders.", eligibility: "Students pursuing CS/IT/ECE with HTML, CSS, JavaScript and object-oriented design basics. Hybrid: 3 days a week in office.", howToApply: "Apply on the posting with your resume. Shortlisted students take an online assessment and interviews.", applyUrl: "https://hiretoday.in/jobdetails/10000155", interests: SW },
  { id: "fampay-backend", title: "Backend Engineering Intern", company: "FamPay", category: "Internship", status: "Open now", mode: "On-site", location: "Bengaluru", international: false, years: [3, 4], branches: CS, stipend: "Paid", deadline: d(6), postedAt: d(-5), description: "Build and harden core payment systems at Fam HQ: write clean code, test and deploy features to production servers.", eligibility: "B.Tech CS or equivalent. Python or Go and AWS are a plus; open-source or GSoC contributions valued.", howToApply: "Apply on the posting. Expect a take-home task followed by two technical interviews.", applyUrl: "https://notify.careers/postings/b64aa856-a0ee-4c62-9c4b-c19373b84f1a", interests: SW },
  { id: "ea-swe", title: "Software Engineering / DevOps Intern", company: "Electronic Arts", category: "Internship", status: "Open now", mode: "Hybrid", location: "Hyderabad", international: false, years: [3, 4], branches: CS, stipend: "Paid", deadline: d(7), postedAt: d(-7), duration: "6 months (4 Jan – 30 Jun 2027)", description: "Gameplay Services team: build backend microservices, automate CI/CD pipelines and present a capstone project to leadership.", eligibility: "CS, Engineering or Data Science students proficient in Go, C++, Java or C#. Docker, Kubernetes and cloud are a bonus.", howToApply: "Apply on the posting (Req ID 216554) with resume and GitHub.", applyUrl: "https://notify.careers/postings/885e83fd-9eec-46ad-b92c-726d2567fa9e", interests: SW },
  // ---- Next week ----
  { id: "paypal-swe", title: "Software Engineer Intern", company: "PayPal", category: "Internship", status: "Open now", mode: "Hybrid", location: "Bengaluru / Chennai", international: false, years: [3, 4], branches: CS, stipend: "Paid", deadline: d(7), postedAt: d(-22), description: "Work on PayPal's global payments platform with engineering teams in Bengaluru and Chennai.", eligibility: "Penultimate or final year CS/IT students with strong data structures and one backend language.", howToApply: "Apply on the posting; online coding test then interviews.", applyUrl: "https://notify.careers/postings/73973c9f-e3dd-4abc-8dd0-b9878da0f517", interests: SW },
  { id: "capone-ba", title: "Business Analyst Intern", company: "Capital One", category: "Internship", status: "Open now", mode: "On-site", location: "Bengaluru", international: false, years: [3, 4], branches: [], stipend: "Paid", deadline: d(6), postedAt: d(-7), description: "Use analytics, statistics and machine learning to solve credit, product and customer problems at Capital One India.", eligibility: "Any branch with strong quantitative and Excel/SQL skills.", howToApply: "Apply on the posting. Rounds: online test, case interview, HR.", applyUrl: "https://notify.careers/postings/a19c94fa-6a40-43c1-baf5-07583711068c", interests: ["Data science", "Finance"] },
  { id: "codevita", title: "TCS CodeVita Season 14", company: "Tata Consultancy Services", category: "Coding contest", status: "Open now", mode: "Hybrid", location: "Online + Grand Finale in India", international: true, years: [], branches: [], stipend: "$20,000 prize", deadline: d(10), postedAt: d(-40), eventDate: d(11), description: "One of the world's largest coding contests. Round 1 runs 11–12 Dec 2026, Round 2 on 8–9 Jan 2027, and the Grand Finale on 4 Mar 2027.", eligibility: "UG/PG students in any science or engineering stream graduating in 2027–2030.", howToApply: "Register on tcscodevita.com before Round 1 and complete the practice round.", applyUrl: "https://www.tcscodevita.com/", interests: SW },
  { id: "cme-sre", title: "Software Engineer Intern (SRE)", company: "CME Group", category: "Internship", status: "Open now", mode: "On-site", location: "Bengaluru", international: false, years: [3, 4], branches: CS, stipend: "Paid", deadline: d(12), postedAt: d(-8), description: "Learn to build, monitor and scale CME's low-latency Customer and Clearing platform, including the migration to Google Cloud.", eligibility: "CS/IT students with Python, Java, C++ or Bash basics and interest in site reliability.", howToApply: "Apply on the posting with resume.", applyUrl: "https://notify.careers/postings/a9d4bc55-d0f8-482f-a50a-ff05b0807529", interests: SW },
  { id: "qualcomm-hw", title: "Interim Engineering Intern – Hardware (2027)", company: "Qualcomm", category: "Internship", status: "Open now", mode: "On-site", location: "Hyderabad / Bengaluru", international: false, years: [3, 4], branches: ["Electronics", "Electrical"], stipend: "Paid", deadline: d(13), postedAt: d(-11), duration: "6 months", description: "SoC design, verification, RF/analog layout, low-power and FPGA design work on Qualcomm's chip teams.", eligibility: "ECE/EEE students with Verilog or VHDL and C/C++ or scripting.", howToApply: "Apply on the posting; selected students take a technical test.", applyUrl: "https://notify.careers/postings/efd066b9-5a38-4ab5-b85e-5ba6ff843c20", interests: ["Electronics and VLSI", "Embedded and IoT"] },
  { id: "swiggy-fft", title: "Food for Thought Challenge 2.0", company: "Swiggy", category: "Competition", status: "Open now", mode: "Remote", location: "Online", international: false, years: [], branches: [], stipend: "₹12,00,000 prize", teamSize: "2–4", deadline: d(5), postedAt: d(-12), description: "Student case competition: find an unmet need on your campus and pitch what Swiggy should build next for college students. Winners get a PPI.", eligibility: "All batches and disciplines; teams from the same college.", howToApply: "Register for Swiggy Student Rewards and submit your team's idea.", applyUrl: "https://offcampusjobs4u.com/swiggy-food-for-thought-challenge-2-0-2026/", interests: ["Product and design", "Marketing"] },
  // ---- Later ----
  { id: "learningpanda", title: "National AI Agents Hackathon 2026", company: "LearningPanda", category: "Hackathon", status: "Open now", mode: "Remote", location: "Online", international: false, years: [], branches: [], stipend: "Free entry", teamSize: "2–4", deadline: d(15), postedAt: d(-12), eventDate: d(18), description: "Build an AI agent that makes learning better: a tutor, study planner, doubt solver or grader. One-week build from 18 to 25 Dec.", eligibility: "College and university students in India, 18+. Inter-college teams allowed.", howToApply: "Sign in on the hackathon page, add your team and invite teammates by email. Closes 15 Dec, 11:59 PM IST.", applyUrl: "https://www.learningpanda.ai/hackathon", interests: AI },
  { id: "yugmora", title: "YUGMORA '26 – 24-hour National Hackathon", company: "CMR Technical Campus", category: "Hackathon", status: "Open now", mode: "On-site", location: "Hyderabad", international: false, years: [], branches: [], stipend: "₹2,00,000 prize", deadline: d(16), postedAt: d(-9), eventDate: d(19), description: "24 hours, six UN SDG-aligned tracks (mobility, climate, fintech, AI and more) with 50+ mentors. Finale 19–20 Dec.", eligibility: "Student teams from any college in India.", howToApply: "Get your team's ticket on Unstop via the YUGMORA site.", applyUrl: "https://www.yugmora.in/", interests: ["Software development", "AI and machine learning"] },
  { id: "paytm-ta", title: "Talent Acquisition Intern – Product Hiring", company: "Paytm", category: "Internship", status: "Open now", mode: "On-site", location: "Noida", international: false, years: [3, 4, 5], branches: ["Business"], stipend: "Paid", deadline: d(17), postedAt: d(-6), description: "Source, screen and engage product talent for India's leading payments company, working with recruiters and hiring managers.", eligibility: "BBA/MBA or any graduate keen on recruitment and HR.", howToApply: "Apply on the posting with resume.", applyUrl: "https://notify.careers/postings/8a210923-e254-4da1-9cce-eb814c3684ea", interests: ["Marketing", "Finance"] },
  { id: "mondelez-tech", title: "Taste The Future – Tech Intern", company: "Mondelēz International", category: "Internship", status: "Open now", mode: "On-site", location: "Mumbai", international: false, years: [3, 4], branches: CS, stipend: "Paid", deadline: d(18), postedAt: d(-6), description: "Technology internship with Mondelēz India (Cadbury, Oreo, Bournvita) on digital and data projects.", eligibility: "CS/IT students; no relocation support.", howToApply: "Apply on the posting.", applyUrl: "https://notify.careers/postings/070ffb9c-a876-434f-a49e-9f1287ff4fd1", interests: SW },
  { id: "ge-vernova", title: "Co-Op Intern – Asset Intelligence", company: "GE Vernova", category: "Internship", status: "Open now", mode: "On-site", location: "Bengaluru", international: false, years: [3, 4], branches: CS, stipend: "Paid", deadline: d(20), postedAt: d(-6), description: "Build AI-powered asset management features for GE Vernova's energy software: code, test, debug and ship in Agile sprints.", eligibility: "CS/IT/STEM students with Python, Java or C++, DSA and Git basics.", howToApply: "Apply on the posting.", applyUrl: "https://notify.careers/postings/e084e36b-d357-4773-8e39-37f32e44f163", interests: ["Software development", "AI and machine learning"] },
  { id: "wtw-actuarial", title: "2026 Graduate Actuarial Trainee", company: "WTW", category: "Internship", status: "Open now", mode: "Hybrid", location: "Gurugram", international: false, years: [5], branches: [], stipend: "Paid", deadline: d(21), postedAt: d(-29), description: "Retirement valuation work (gratuity, leave, pension) with WTW's actuarial consulting team.", eligibility: "2026 graduates in Commerce, Economics, Maths, Statistics or Business.", howToApply: "Apply on the posting.", applyUrl: "https://notify.careers/postings/eb308f09-2d7b-4b84-9c6a-66a248dfd71c", interests: ["Finance", "Data science"] },
  { id: "hackz26", title: "HackZ'26 – Security Hackathon", company: "CEG, Anna University", category: "Hackathon", status: "Open now", mode: "Remote", location: "Online", international: false, years: [], branches: [], stipend: "₹1,83,000 prize", teamSize: "2–4", deadline: d(25), postedAt: d(-25), description: "National hackathon by CSEA, CEG with MeitY's ISEA initiative, powered by Temenos and supported by IBM. Six tracks; every solution must build in security.", eligibility: "UG/PG students in India. Cross-college teams allowed.", howToApply: "Register your team on Unstop.", applyUrl: "https://www.hackathonradar.com/database/hackathon/hackz-26-2026", interests: ["Cybersecurity", "Software development"] },
  { id: "db-tech", title: "Technology Internship – India", company: "Deutsche Bank", category: "Internship", status: "Open now", mode: "Hybrid", location: "Pune / Bengaluru / Mumbai", international: false, years: [3], branches: [], stipend: "Paid", deadline: d(243), postedAt: d(-68), duration: "8–10 weeks", description: "Summer technology internship at Deutsche Bank's India technology centres, with a route to the graduate programme.", eligibility: "Penultimate-year students. First and second years can join the Insight programme.", howToApply: "Apply on Deutsche Bank's students and graduates site.", applyUrl: "https://careers.db.com/students-graduates/", interests: ["Software development", "Finance"] },
  // ---- Opening soon ----
  { id: "gsoc-2027", title: "Google Summer of Code 2027", company: "Google", category: "Internship", status: "Opening soon", mode: "Remote", location: "Remote", international: true, years: [], branches: [], stipend: "$1,500 – $6,600 stipend", opensAt: d(90), deadline: d(120), postedAt: d(-3), description: "Paid, mentored open-source work with hundreds of organisations over the summer.", eligibility: "Students and beginners to open source, 18+.", howToApply: "Pick an organisation now and start contributing. Proposals open in early 2027.", applyUrl: "https://summerofcode.withgoogle.com/", interests: SW },
  // ---- Always open ----
  { id: "razorpay-ai", title: "AI Builder Internship (Buildathon)", company: "Razorpay", category: "Internship", status: "Always open", mode: "On-site", location: "Bengaluru", international: false, years: [2, 3, 4], branches: [], stipend: "₹75,000 / month", postedAt: d(-30), duration: "6 or 12 months", description: "Student-only hiring track: build a real AI agent on one of five tracks and skip the resume screen. Strong builds go straight to a panel interview.", eligibility: "Students graduating 2027–2029.", howToApply: "Pick a track, push a public repo, record a 5-minute pitch and submit.", applyUrl: "https://razorpay.com/buildathon/", interests: AI },
  { id: "google-students", title: "Student Internships (STEP & SWE)", company: "Google", category: "Internship", status: "Always open", mode: "On-site", location: "Bengaluru / Hyderabad", international: false, years: [1, 2, 3, 4], branches: CS, stipend: "Paid", postedAt: d(-14), description: "Google's student programmes in India, including STEP for early-year students and SWE internships.", eligibility: "Undergraduates in CS or related fields; roles list year-specific criteria.", howToApply: "Browse open student roles on Google Careers and apply with resume and transcript.", applyUrl: "https://www.google.com/about/careers/applications/students/", interests: SW },
  { id: "amazon-students", title: "SDE Internships for Students", company: "Amazon", category: "Internship", status: "Always open", mode: "On-site", location: "Bengaluru / Hyderabad / Chennai", international: false, years: [3, 4], branches: CS, stipend: "Paid", postedAt: d(-20), description: "Amazon's student internship roles in software development, applied science and more.", eligibility: "Penultimate and final year students.", howToApply: "Search student roles on amazon.jobs and apply.", applyUrl: "https://www.amazon.jobs/en/teams/internships-for-students", interests: SW },
  { id: "gs-students", title: "Programmes & Internships", company: "Goldman Sachs", category: "Internship", status: "Always open", mode: "On-site", location: "Bengaluru / Hyderabad", international: false, years: [2, 3], branches: [], stipend: "Paid", postedAt: d(-18), description: "Engineering, risk and operations internships at Goldman Sachs India.", eligibility: "Undergraduates; see each programme for year rules.", howToApply: "Pick your programme on the Goldman Sachs students page.", applyUrl: "https://www.goldmansachs.com/careers/students/programs-and-internships", interests: ["Finance", "Software development"] },
  { id: "isro-intern", title: "Internship & Student Projects", company: "ISRO", category: "Internship", status: "Always open", mode: "On-site", location: "ISRO centres across India", international: false, years: [3, 4], branches: ["Mechanical", "Electronics", "Electrical", "Computer Science"], stipend: "Certificate", postedAt: d(-40), description: "Project work at ISRO centres for engineering and science students.", eligibility: "UG/PG students in engineering or science, CGPA 6.32+ (60%).", howToApply: "Register on the ISRO internship portal with a college letter.", applyUrl: "https://www.isro.gov.in/InternshipAndProjects.html", interests: ["Research", "Mechanical design", "Electronics and VLSI"] },
  { id: "kaggle", title: "Kaggle Competitions", company: "Kaggle", category: "Coding contest", status: "Always open", mode: "Remote", location: "Online", international: true, years: [], branches: [], postedAt: d(-30), description: "Ongoing machine-learning competitions, including the monthly Playground series for practice.", eligibility: "Anyone with a Kaggle account.", howToApply: "Join any open competition on Kaggle.", applyUrl: "https://www.kaggle.com/competitions", interests: AI },
  { id: "codeforces", title: "Codeforces Rounds", company: "Codeforces", category: "Coding contest", status: "Always open", mode: "Remote", location: "Online", international: true, years: [], branches: [], postedAt: d(-2), description: "Weekly competitive programming rounds for every level (Div. 1–4).", eligibility: "Open to everyone.", howToApply: "Register for an upcoming round on Codeforces.", applyUrl: "https://codeforces.com/contests", interests: SW },
  { id: "advent-of-code", title: "Advent of Code 2026", company: "Advent of Code", category: "Coding contest", status: "Open now", mode: "Remote", location: "Online", international: true, years: [], branches: [], stipend: "Free", deadline: d(25), postedAt: d(-1), eventDate: d(1), description: "A puzzle a day from 1 to 25 December, in any language. Great for practice and college leaderboards.", eligibility: "Anyone.", howToApply: "Log in on adventofcode.com and start Day 1.", applyUrl: "https://adventofcode.com/", interests: SW },
  { id: "mlh-season", title: "MLH Hackathon Season 2027", company: "Major League Hacking", category: "Hackathon", status: "Always open", mode: "Hybrid", location: "Online + campuses", international: true, years: [], branches: [], postedAt: d(-10), description: "The official student hackathon league: weekend hackathons online and on campuses all season.", eligibility: "Students worldwide.", howToApply: "Pick an event on the MLH season page and register.", applyUrl: "https://mlh.io/seasons/2027/events", interests: SW },
  // ---- Recently closed ----
  { id: "negd-winter", title: "Winter Technical Internship 2026", company: "NeGD, MeitY", category: "Internship", status: "Open now", mode: "On-site", location: "New Delhi", international: false, years: [3, 4], branches: CS, stipend: "₹20,000 / month", deadline: d(-1), postedAt: d(-7), description: "50 positions across software, UI/UX, testing, data, AI/ML and DevOps on national e-governance projects.", eligibility: "Engineering students in CS/IT.", howToApply: "Applications closed on 29 November.", applyUrl: "https://www.jagranjosh.com/news/government-offers-rs-20000-monthly-stipend-for-six-month-internship-across-50-positions-apply-here-189174", interests: SW },
  { id: "srujan-2026", title: "Srujan 2026 Mega Hackathon", company: "B.K. Birla College × L&T", category: "Hackathon", status: "Open now", mode: "Hybrid", location: "Maharashtra", international: false, years: [], branches: [], stipend: "₹1,50,000 prize", deadline: d(-15), postedAt: d(-46), description: "National student hackathon on AI, cybersecurity, smart infrastructure and sustainability.", eligibility: "Students in recognised Indian institutions, teams of 2–4.", howToApply: "Registration closed on 15 November.", applyUrl: "https://internshala.com/competitions/srujan-2026-mega-hackathon/", interests: ["Cybersecurity", "Embedded and IoT"] },
];

for (const o of OPPORTUNITIES) o.interests ??= [];

export function daysLeft(o: Opportunity): number | null {
  if (!o.deadline) return null;
  return Math.floor((new Date(o.deadline).getTime() - Date.now()) / DAY);
}

export function daysLeftLabel(o: Opportunity) {
  const n = daysLeft(o);
  if (n === null) return "No deadline";
  if (n <= 0) return "Closes today";
  if (n === 1) return "1 day left";
  return `${n} days left`;
}

export type Group = "today" | "week" | "nextWeek" | "new" | "always";
export const GROUP_LABELS: Record<Group, string> = {
  today: "Closing today",
  week: "Closing this week",
  nextWeek: "Deadlines next week",
  new: "New this week",
  always: "Always open",
};

/** STU-03: a card can sit in "New this week" as well as a deadline group. */
export function groupOpportunities(list: Opportunity[]) {
  const out: Record<Group, Opportunity[]> = { today: [], week: [], nextWeek: [], new: [], always: [] };
  for (const o of list) {
    const n = daysLeft(o);
    if (o.status === "Always open" || n === null) out.always.push(o);
    else if (n <= 0) out.today.push(o);
    else if (n <= 7) out.week.push(o);
    else if (n <= 14) out.nextWeek.push(o);
    if ((Date.now() - new Date(o.postedAt).getTime()) / DAY <= 7) out.new.push(o);
  }
  for (const k of Object.keys(out) as Group[]) out[k].sort((a, b) => (daysLeft(a) ?? 999) - (daysLeft(b) ?? 999));
  return out;
}

export interface Filters {
  q: string;
  year: number | "all";
  branch: string | "all";
  category: Category | "all";
  region: "all" | "domestic" | "international";
  mode: Mode | "all";
  closing?: "all" | "today" | "week" | "month";
}
export const EMPTY_FILTERS: Filters = { q: "", year: "all", branch: "all", category: "all", region: "all", mode: "all", closing: "all" };

export type SortKey = "closing" | "newest" | "pay";
/** Number from a stipend/prize string ("₹1,10,000 / month" -> 110000); 0 when none. */
export const payValue = (o: Opportunity) => Number((o.stipend ?? "").replace(/[^\d]/g, "")) || 0;
export function sortOpportunities(list: Opportunity[], key: SortKey) {
  const dl = (o: Opportunity) => (o.deadline ? +new Date(o.deadline) : Infinity);
  const out = [...list];
  if (key === "newest") out.sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt));
  else if (key === "pay") out.sort((a, b) => payValue(b) - payValue(a) || dl(a) - dl(b));
  else out.sort((a, b) => dl(a) - dl(b));
  return out;
}

export function matches(o: Opportunity, f: Filters) {
  if (f.year !== "all" && o.years.length && !o.years.includes(f.year)) return false;
  if (f.branch !== "all" && o.branches.length && !o.branches.includes(f.branch)) return false;
  if (f.category !== "all" && o.category !== f.category) return false;
  if (f.region === "domestic" && o.international) return false;
  if (f.region === "international" && !o.international) return false;
  if (f.mode !== "all" && o.mode !== f.mode) return false;
  if (f.closing && f.closing !== "all") {
    const n = daysLeft(o);
    const max = f.closing === "today" ? 0 : f.closing === "week" ? 7 : 31;
    if (n === null || n > max) return false;
  }
  if (f.q.trim()) {
    const hay = `${o.title} ${o.company} ${o.category} ${o.location} ${o.description}`.toLowerCase();
    if (!f.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

export const getOpportunity = (id: string) => OPPORTUNITIES.find((o) => o.id === id);

// ---------- Design-book helpers (student portal) ----------
export const INTERESTS = ["Software development", "AI and machine learning", "Data science", "Cybersecurity", "Electronics and VLSI", "Embedded and IoT", "Robotics", "Mechanical design", "Civil and construction", "Biotech", "Finance", "Marketing", "Product and design", "Research"];
export const TYPE_CHIPS: { v: Category | "all"; label: string }[] = [
  { v: "all", label: "All" }, { v: "Internship", label: "Internships" }, { v: "Hackathon", label: "Hackathons" },
  { v: "Coding contest", label: "Coding contests" }, { v: "Competition", label: "Competitions" }, { v: "Event", label: "Events" },
];

export const isClosed = (o: Opportunity, now = Date.now()) => !!o.deadline && new Date(o.deadline).getTime() < now;
export const isNew = (o: Opportunity, now = Date.now()) => (now - new Date(o.postedAt).getTime()) / DAY <= 7;
export const isPrize = (o: Opportunity) => !!o.stipend && /prize/i.test(o.stipend);
export const initials = (name: string) => name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("") || name.slice(0, 2).toUpperCase();
export const destination = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };

const IST: Intl.DateTimeFormatOptions = { timeZone: "Asia/Kolkata" };
const shortDay = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { ...IST, weekday: "short", day: "numeric", month: "short" }).replace(",", "");
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { ...IST, day: "numeric", month: "short" });
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { ...IST, hour: "numeric", minute: "2-digit" }).toUpperCase();

export function yearsLabel(o: Opportunity) {
  if (!o.years.length) return "Open to everyone";
  if (o.years.some((y) => y === 0 || y === 5)) return [...o.years].sort().map(stageLabel).join(", ");
  const ord = (y: number) => `${y}${(["st", "nd", "rd", "th"][Math.min(y, 4) - 1] ?? "th")}`;
  const ys = [...o.years].sort();
  return `${ys.length > 1 ? ys.slice(0, -1).map(ord).join(", ") + " and " + ord(ys.at(-1)!) : ord(ys[0] ?? 1)} year`;
}
const BRANCH_SHORT: Record<string, string> = { "Computer Science": "CSE", Electronics: "ECE", Mechanical: "ME", Civil: "CE", Electrical: "EEE", "Information Technology": "IT", Chemical: "CHE", Business: "BBA" };
export const eligibilityLabel = (o: Opportunity) => o.branches.length ? `${yearsLabel(o)} · ${o.branches.map((b) => BRANCH_SHORT[b] ?? b).join(", ")}` : yearsLabel(o);

export type Urgency = "now" | "soon" | "calm" | "closed";
/** Deadline always written in words (design book ch. 17), IST. */
export function deadlineLabel(o: Opportunity, now = Date.now()): { text: string; urgency: Urgency } {
  if (o.status === "Always open" || !o.deadline) return { text: "Always open", urgency: "calm" };
  if (isClosed(o, now)) return { text: `Closed on ${shortDate(o.deadline)}`, urgency: "closed" };
  if (o.status === "Opening soon") return { text: o.opensAt ? `Opens ${shortDay(o.opensAt)}` : "Opening soon", urgency: "calm" };
  const n = Math.floor((new Date(o.deadline).getTime() - now) / DAY);
  if (n <= 0) return { text: `Closes today, ${time(o.deadline)}`, urgency: "now" };
  if (n === 1) return { text: `Closes tomorrow · ${shortDay(o.deadline)}`, urgency: "soon" };
  return { text: `${n} days left · ${shortDay(o.deadline)}`, urgency: n <= 3 ? "soon" : "calm" };
}

export type Section = "today" | "picks" | "week" | "new" | "nextWeek" | "later" | "soon" | "always";
export const SECTION_ORDER: Section[] = ["today", "picks", "week", "new", "nextWeek", "later", "soon", "always"];
export const SECTION_LABELS: Record<Section, string> = {
  today: "Closing today", picks: "Picked for you", week: "Closing this week", new: "New this week",
  nextWeek: "Closing next week", later: "Closing later", soon: "Opening soon", always: "Always open",
};
export interface Placed { o: Opportunity; reason?: string | undefined }

/** One-section rule: each item appears once, in its most urgent section. Expired items never appear. */
export function dashboardSections(list: Opportunity[], interests: string[] = [], now = Date.now()) {
  const out = Object.fromEntries(SECTION_ORDER.map((k) => [k, [] as Placed[]])) as Record<Section, Placed[]>;
  const reasonFor = (o: Opportunity) => {
    const m = (o.interests ?? []).filter((i) => interests.includes(i));
    return m.length ? `Matches: ${m.slice(0, 2).join(" · ")}` : undefined;
  };
  const open = list.filter((o) => !isClosed(o, now)).sort((a, b) => (a.deadline ? +new Date(a.deadline) : Infinity) - (b.deadline ? +new Date(b.deadline) : Infinity));
  const rest: Opportunity[] = [];
  for (const o of open) {
    const n = o.deadline ? Math.floor((new Date(o.deadline).getTime() - now) / DAY) : null;
    if (o.status === "Open now" && n !== null && n <= 0) out.today.push({ o, reason: reasonFor(o) });
    else rest.push(o);
  }
  let picks = rest.filter((o) => o.status === "Open now" && reasonFor(o)).slice(0, 5);
  // Never leave Recommended empty: fall back to one open item when no interests match.
  if (!picks.length) picks = rest.filter((o) => o.status === "Open now").slice(0, 1);
  out.picks = picks.map((o) => ({ o, reason: reasonFor(o) ?? "Popular with students like you" }));
  for (const o of rest) {
    if (picks.includes(o)) continue;
    const n = o.deadline ? Math.floor((new Date(o.deadline).getTime() - now) / DAY) : null;
    if (o.status === "Always open" || n === null) out.always.push({ o });
    else if (o.status === "Opening soon") out.soon.push({ o });
    else if (n <= 7) out.week.push({ o });
    else if (isNew(o, now)) out.new.push({ o });
    else if (n <= 14) out.nextWeek.push({ o });
    else out.later.push({ o });
  }
  return out;
}

// ---- Home quick filter cards ----
export type QuickFilter = "open" | "sunday" | "ten" | "beginner" | "new";
export const QUICK_FILTERS: { k: QuickFilter; label: string }[] = [
  { k: "open", label: "Open for you" },
  { k: "sunday", label: "Close by Sunday" },
  { k: "ten", label: "Within 10 days" },
  { k: "beginner", label: "Beginner-friendly" },
  { k: "new", label: "New since your last visit" },
];
const IST_MS = 5.5 * 3600000;
/** End of the coming Sunday (23:59:59 IST) as epoch ms. */
export function endOfSundayIST(now = Date.now()) {
  const t = new Date(now + IST_MS);
  const add = (7 - t.getUTCDay()) % 7;
  return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + add, 23, 59, 59) - IST_MS;
}
export function quickMatch(o: Opportunity, k: QuickFilter, lastVisit: number, now = Date.now()) {
  if (isClosed(o, now)) return false;
  const dl = o.deadline ? +new Date(o.deadline) : null;
  switch (k) {
    case "open": return o.status !== "Opening soon";
    case "sunday": return dl !== null && dl <= endOfSundayIST(now);
    case "ten": return dl !== null && dl - now <= 10 * DAY;
    case "beginner": return o.years.length === 0 || o.years.includes(1) || o.years.includes(2);
    case "new": return +new Date(o.postedAt) > lastVisit;
  }
}

/** Similar open items: same type or shared interest, excluding self and closed ones. */
export function similarOpportunities(o: Opportunity, n = 3, list = OPPORTUNITIES, now = Date.now()) {
  return list
    .filter((x) => x.id !== o.id && !isClosed(x, now) && x.company !== o.company)
    .map((x) => ({ x, score: (x.category === o.category ? 2 : 0) + (x.interests ?? []).filter((i) => o.interests?.includes(i)).length }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n).map((r) => r.x);
}
export const moreFromOrg = (o: Opportunity, list = OPPORTUNITIES, now = Date.now()) =>
  list.filter((x) => x.id !== o.id && x.company === o.company && !isClosed(x, now));
export const splitSteps = (text: string) => text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
export function eligibilityMatch(o: Opportunity, p: { year: number; branch: string } | null) {
  const year = !o.years.length || (!!p && o.years.includes(p.year));
  const branch = !o.branches.length || (!!p && o.branches.includes(p.branch));
  return { year, branch, all: year && branch };
}
