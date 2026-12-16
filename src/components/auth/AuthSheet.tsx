import { useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { CheckCircle2, Eye, EyeOff, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { joinCollege, previewCode, rosterBatch } from "@/lib/college-join";
import { actions, getState, type Student } from "@/lib/store";
import { EMPTY_STORY, fillFromResume, missingItems, storyCompleteness, type StudentStory } from "@/lib/story";
import { DEMO_STUDENT, showcaseStory } from "@/lib/demo-seed";
import { VERIFIED_STORY, VERIFIED_STUDENT, VERIFIED_VERIFIER } from "@/lib/verified-account";
import { homeBuild } from "@/lib/home-build";

export interface AuthIntent { mode: "signup" | "login" }

// Public credential for the frontend presentation demo.
const DEMO_PASSWORD = "NxtInternDemo2026!";
// Demo sign-ups stay in this browser. Derive a verifier so passwords are never stored as entered.
async function passwordVerifier(email: string, password: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2", salt: encoder.encode(email), iterations: 100_000, hash: "SHA-256",
  }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const BLANK: Student = { email: "", name: "", college: "NextIntern University", branch: "Computer Science", year: 2, semester: 3, mobile: "", interests: [] };
const guessName = (email: string) => (email.split("@")[0] ?? "").split(/[._\d]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

export function AuthSheet({ intent }: { intent: AuthIntent }) {
  const nav = useNavigate();
  const [mode, setMode] = useState(intent.mode);
  const [step, setStep] = useState<"account" | "resume" | "result">("account");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [student, setStudent] = useState<Student | null>(null);
  const [verifier, setVerifier] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [story, setStory] = useState<StudentStory | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const codeCheck = code.trim().length >= 4 ? previewCode(code) : null;

  const enter = (profile: Student, st: StudentStory, to: "/" | "/profile", newVerifier?: string) => {
    const batch = rosterBatch(profile.email);
    homeBuild.arm();
    actions.login(batch ? { ...profile, batch } : profile, st, newVerifier);
    nav({ to, replace: true });
  };
  const finishSignup = (s: Student, st: StudentStory, to: "/" | "/profile") => enter(s, st, to, verifier);
  const onFile = (f?: File) => {
    if (!f || !student) return;
    setReading(f.name);
    setTimeout(() => { const s = { ...student, resumeName: f.name }; setStudent(s); setStory(fillFromResume(s, f.name)); setReading(null); setStep("result"); }, 1800);
  };

  if (step === "result" && student && story) {
    const pct = storyCompleteness(story, student);
    const left = missingItems(story, student).slice(0, 4);
    return (
      <div className="space-y-5 text-center">
        <h1 className="font-display text-2xl">Your story is {pct}% ready</h1>
        <div className="mx-auto grid h-32 w-32 place-items-center rounded-full" style={{ background: `conic-gradient(var(--color-primary) ${pct * 3.6}deg, var(--color-secondary) 0)` }}>
          <div className="grid h-24 w-24 place-items-center rounded-full bg-card font-display text-3xl font-bold tabular">{pct}%</div>
        </div>
        <p className="text-base">We read {student.resumeName} and filled what we could.</p>
        {left.length > 0 && <ul className="space-y-1.5 text-left">{left.map((m) => <li key={m.text} className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm"><span className="h-2 w-2 shrink-0 rounded-full bg-coral" />{m.text}</li>)}</ul>}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="outline" className="h-12 text-base" onClick={() => finishSignup(student, story, "/profile")}>Continue filling</Button>
          <Button className="h-12 text-base" onClick={() => finishSignup(student, story, "/")}>Go to Home</Button>
        </div>
      </div>
    );
  }

  if (step === "resume" && student) return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl">Add your resume</h1>
        <p className="mt-1 text-base">We'll fill My Story from it so you type less. You can skip this.</p>
      </div>
      <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" aria-label="Resume file" onChange={(e) => onFile(e.target.files?.[0])} />
      <button type="button" disabled={!!reading} onClick={() => fileRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}
        className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 px-4 py-10 text-center transition hover:bg-primary/10">
        {reading ? <><Loader2 className="h-8 w-8 animate-spin text-primary" /><span className="font-semibold">Reading your resume...</span><span className="text-sm text-muted-foreground">{reading}</span></>
          : <><Upload className="h-8 w-8 text-primary" /><span className="font-semibold">Upload resume</span><span className="text-sm text-muted-foreground">PDF or Word, tap or drop here</span></>}
      </button>
      <Button variant="ghost" className="h-12 w-full text-base" disabled={!!reading} onClick={() => finishSignup(student, EMPTY_STORY, "/")}>Skip for now</Button>
    </div>
  );

  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault();
      if (pending) return;
      setError("");
      const address = email.trim().toLowerCase();
      const { demoProfile, localAccounts } = getState();
      const account = localAccounts?.find((entry) => entry.student.email === address);
      setPending(true);
      try {
        if (mode === "login") {
          if (address === DEMO_STUDENT.email && pw === DEMO_PASSWORD) {
            return enter(demoProfile?.student ?? DEMO_STUDENT, demoProfile?.story ?? showcaseStory(DEMO_STUDENT), "/");
          }
          if (address === VERIFIED_STUDENT.email && await passwordVerifier(address, pw) === VERIFIED_VERIFIER) {
            // First login saves it as a local account, so later profile edits survive logout.
            return enter(account?.student ?? VERIFIED_STUDENT, account?.story ?? VERIFIED_STORY, "/", account ? undefined : VERIFIED_VERIFIER);
          }
          if (account && account.verifier === await passwordVerifier(address, pw)) {
            return enter(account.student, account.story ?? EMPTY_STORY, "/");
          }
          setError("Email or password is incorrect.");
          return;
        }
        if (address === DEMO_STUDENT.email || address === VERIFIED_STUDENT.email || account) {
          setError("This email already has an account. Log in instead.");
          return;
        }
        if (code.trim() && !codeCheck?.ok) return;
        setVerifier(await passwordVerifier(address, pw));
        setPw("");
        setStudent({ ...BLANK, email: address, name: guessName(address), college: joinCollege(address, codeCheck?.ok ? code : undefined) });
        setStep("resume");
      } catch {
        setError("Could not continue. Please try again.");
      } finally {
        setPending(false);
      }
    }}>
      <div>
        <h1 className="font-display text-2xl">{mode === "login" ? "Welcome back" : "Start your board"}</h1>
        <p className="mt-1 text-base">{mode === "login" ? "Log in to see what closes next." : "Sign up with your email. College code and resume are optional."}</p>
      </div>
      <div className="space-y-1.5"><Label htmlFor="au-e">Email</Label><Input id="au-e" type="email" autoComplete="username" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu.in" className="h-11 text-base" /></div>
      <div className="space-y-1.5">
        <Label htmlFor="au-p">Password{mode === "signup" && " (6+ characters)"}</Label>
        <div className="relative">
          <Input id="au-p" type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "signup" ? 6 : undefined} value={pw} onChange={(e) => setPw(e.target.value)} className="h-11 pr-12 text-base" />
          <Button type="button" variant="ghost" size="icon" className="absolute inset-y-0 right-0 h-11 w-11 text-muted-foreground" aria-label={showPassword ? "Hide password" : "Show password"} aria-controls="au-p" onClick={() => setShowPassword((visible) => !visible)}>
            {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </Button>
        </div>
      </div>
      {mode === "signup" && (
        <div className="space-y-1.5"><Label htmlFor="au-c">College code <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id="au-c" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. SRMAP-2027" className="h-11 font-mono uppercase" autoComplete="off" />
          {codeCheck && (codeCheck.ok ? <p className="flex items-center gap-1.5 text-sm font-medium text-teal-deep"><CheckCircle2 className="h-4 w-4" />You'll be tagged to {codeCheck.college.name}</p> : <p className="text-sm text-coral-deep">{codeCheck.reason}</p>)}
        </div>
      )}
      {error && <p role="alert" className="text-sm text-coral-deep">{error}</p>}
      <Button type="submit" disabled={pending} className="h-12 w-full text-base">{mode === "login" ? "Log in" : "Continue"}</Button>
      {mode === "signup" && (
        <p className="text-center text-sm text-muted-foreground">Have an account?{" "}
          <button type="button" disabled={pending} className="font-semibold text-teal-deep" onClick={() => { setMode("login"); setError(""); setPw(""); setShowPassword(false); }}>Log in</button>
        </p>
      )}
    </form>
  );
}
