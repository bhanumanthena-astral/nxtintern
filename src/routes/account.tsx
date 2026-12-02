import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAllOpportunities } from "@/lib/live-opps";
import { BookOpen, ChevronRight, LogOut, Mail, MessageCircle, RotateCcw } from "lucide-react";
import { RequireStudent } from "@/components/RequireStudent";
import { Switch } from "@/components/ui/switch";
import { dashboardSections, deadlineLabel, EMPTY_FILTERS, matches } from "@/lib/data";
import { actions, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { useState } from "react";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { joinCollege, previewCode } from "@/lib/college-join";

export const Route = createFileRoute("/account")({
  head: () => pageHead("Profile and settings", "Your NextIntern account, WhatsApp and email alerts."),
  component: () => <RequireStudent><Account /></RequireStudent>,
});

function Account() {
  const { student, digest } = useStore();
  const navigate = useNavigate();
  const all = useAllOpportunities();
  const s = dashboardSections(all.filter((o) => matches(o, { ...EMPTY_FILTERS, year: student!.year, branch: student!.branch })), student!.interests ?? []);
  const closing = [...s.today, ...s.picks, ...s.week].slice(0, 3);
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-navy font-display text-xl font-bold text-primary-foreground">{student!.name.charAt(0).toUpperCase()}</span>
        <div className="min-w-0"><h1 className="font-display text-2xl font-bold sm:text-[32px]">Profile and settings</h1><p className="truncate text-muted-foreground">{student!.email}</p></div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Account</h2>
        <div className="divide-y rounded-2xl border bg-card shadow-soft">
          <div className="flex items-center gap-3 p-4"><Mail className="h-5 w-5 text-teal-deep" /><div className="min-w-0 flex-1"><p className="font-medium">Sign-in email</p><p className="truncate text-sm text-muted-foreground">{student!.email}</p></div></div>
          <CollegeCode />
          <Link to="/profile" hash="personal" className="flex items-center gap-3 p-4 hover:bg-secondary/60"><BookOpen className="h-5 w-5 text-teal-deep" /><div className="flex-1"><p className="font-medium">Edit personal details in My Story</p><p className="text-sm text-muted-foreground">Name, mobile, college, branch and more</p></div><ChevronRight className="h-5 w-5 text-muted-foreground" /></Link>
        </div>
      </section>

      <section id="alerts" className="scroll-mt-20 space-y-4">
        <h2 className="font-display text-xl font-bold">Alerts</h2>
        <div className="divide-y rounded-2xl border bg-card shadow-soft">
          <Row icon={<MessageCircle className="h-5 w-5" />} title="WhatsApp" desc={student!.mobile ? "At most one message a day, only when something closes or is new for you." : "Add your mobile number in My Story to turn this on."}>
            <Switch aria-label="WhatsApp alerts" checked={digest.whatsapp} disabled={!student!.mobile} onCheckedChange={(c) => actions.setDigest({ whatsapp: c })} />
          </Row>
          <Row icon={<Mail className="h-5 w-5" />} title="Email" desc="A summary every Sunday morning.">
            <Switch aria-label="Email alerts" checked={digest.email} onCheckedChange={(c) => actions.setDigest({ email: c, frequency: "weekly" })} />
          </Row>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Preview of your next WhatsApp message</p>
          <div className="max-w-sm rounded-2xl rounded-tl-sm bg-accent p-4 text-sm leading-relaxed text-foreground shadow-soft">
            <p className="font-semibold">NextIntern · {closing.length} for you</p>
            <ul className="mt-2 space-y-1.5">{closing.map((p) => <li key={p.o.id}>• <span className="font-medium">{p.o.title}</span>, {p.o.company} — {deadlineLabel(p.o).text}</li>)}</ul>
            <p className="mt-2 text-teal-deep underline">nextintern.in/home</p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
      <button onClick={() => { actions.resetDemo(); toast.success("Demo reset: Riya Sharma, SRM University, with a full My Apps board"); navigate({ to: "/applications" }); }} className="inline-flex h-11 items-center gap-2 rounded-full border bg-card px-5 text-sm font-semibold text-muted-foreground hover:text-foreground"><RotateCcw className="h-4 w-4" />Reset demo data</button>
      <button onClick={() => { actions.logout(); navigate({ to: "/" }); }} className="inline-flex h-11 items-center gap-2 rounded-full border bg-card px-5 text-sm font-semibold text-muted-foreground hover:text-foreground"><LogOut className="h-4 w-4" />Log out</button>
      </div>
    </div>
  );
}

function Row({ icon, title, desc, children }: { icon: React.ReactNode; title: string; desc: string; children: React.ReactNode }) {
  return <div className="flex items-center gap-3 p-4"><span className="text-teal-deep">{icon}</span><div className="flex-1"><div className="font-medium">{title}</div><div className="text-sm text-muted-foreground">{desc}</div></div>{children}</div>;
}

function CollegeCode() {
  const { student } = useStore();
  const [code, setCode] = useState("");
  const check = code.trim().length >= 4 ? previewCode(code) : null;
  const apply = () => { if (!check?.ok) return; const c = joinCollege(student!.email, code); actions.updateProfile({ college: c }); toast.success(`You're now tagged to ${c}`); setCode(""); };
  return (
    <div className="flex flex-wrap items-center gap-3 p-4">
      <GraduationCap className="h-5 w-5 text-teal-deep" />
      <div className="min-w-0 flex-1"><p className="font-medium">College</p><p className="truncate text-sm text-muted-foreground">{student!.college}</p></div>
      <div className="flex w-full gap-2 sm:w-auto">
        <Input aria-label="College code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Have a code?" className="h-10 font-mono sm:w-40" />
        <Button className="h-10" disabled={!check?.ok} onClick={apply}>Apply</Button>
      </div>
      {check && !check.ok && <p className="w-full text-sm text-coral-deep">{check.reason}</p>}
      {check?.ok && <p className="w-full text-sm text-teal-deep">Tags you to {check.college.name}</p>}
    </div>
  );
}
