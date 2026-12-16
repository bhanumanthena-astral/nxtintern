import { Link, createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Calendar, Check, CheckCircle2, ExternalLink, MapPin, Share2, ShieldCheck, Trophy, Users, X } from "lucide-react";
import { toast } from "sonner";
import { RequireStudent } from "@/components/RequireStudent";
import { OrgAvatar, PrizeChip, SaveButton, applyAndLog } from "@/components/OpportunityCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type Opportunity, deadlineLabel, destination, eligibilityLabel, eligibilityMatch, getOpportunity, isNew, isPrize, moreFromOrg, similarOpportunities, splitSteps, yearsLabel } from "@/lib/data";
import { actions, useStore } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { isLiveId, useAllOpportunities } from "@/lib/live-opps";
import { STATUS_OPTIONS, statusLabel, statusStep, statusTone } from "@/lib/status";
import type { AppStatus } from "@/lib/store";

export const Route = createFileRoute("/opportunities/$id")({
  loader: ({ params }) => { const o = getOpportunity(params.id); if (!o && !isLiveId(params.id)) throw notFound(); return o ?? null; },
  head: ({ loaderData }) => loaderData ? pageHead(`${loaderData.title} at ${loaderData.company}`, loaderData.description) : { meta: [{ title: "Opportunity · NextIntern" }, { name: "robots", content: "noindex" }] },
  component: () => <RequireStudent><DetailGate /></RequireStudent>,
});

const fmt = (iso?: string) => iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) + " IST" : "—";
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

function Chip({ children, tone }: { children: React.ReactNode; tone?: "coral" | "teal" | undefined }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium",
    tone === "coral" ? "border-coral/30 bg-coral/10 text-coral-deep" : tone === "teal" ? "border-primary/30 bg-accent text-accent-foreground" : "bg-card text-foreground")}>{children}</span>;
}

function DetailGate() {
  const { id } = Route.useParams();
  const all = useAllOpportunities();
  const o = all.find((x) => x.id === id);
  if (!o) return <div className="mx-auto max-w-xl px-4 py-16 text-center"><h1 className="font-display text-2xl font-bold">This opportunity is no longer listed</h1><Link to="/explore" className="mt-4 inline-block font-semibold text-teal-deep">Explore open ones</Link></div>;
  return <Detail o={o} all={all} />;
}

function Detail({ o, all }: { o: Opportunity; all: Opportunity[] }) {
  const router = useRouter();
  const { followed, student, appStatus, clicks } = useStore();
  const isFollowing = followed.includes(o.company);
  const d = deadlineLabel(o);
  const closed = d.urgency === "closed";
  const soon = o.status === "Opening soon";
  const status = appStatus[o.id];
  const visited = clicks.some((c) => c.opportunityId === o.id);
  const elig = eligibilityMatch(o, student);
  const similar = similarOpportunities(o, 3, all);
  const more = moreFromOrg(o, all).slice(0, 3);
  const steps = splitSteps(o.howToApply);
  const share = async () => { try { await navigator.clipboard.writeText(window.location.href); toast.success("Link copied"); } catch { toast("Couldn't copy the link"); } };

  const glance = [
    { icon: Calendar, k: "Deadline", v: o.deadline ? fmt(o.deadline) : soon ? `Opens ${fmt(o.opensAt)}` : "Always open" },
    { icon: Trophy, k: isPrize(o) ? "Prize" : "Stipend", v: o.stipend ?? "Not stated" },
    { icon: MapPin, k: "Where", v: `${o.mode} · ${o.location}${o.international ? " · International" : ""}` },
    { icon: Users, k: "Who can apply", v: eligibilityLabel(o) },
  ];

  const nav = [["about", "About"], ["eligibility", "Eligibility"], ["apply", "How to apply"], ["dates", "Key dates"]] as const;

  return (
    <div className="mx-auto max-w-6xl overflow-x-clip px-4 pb-64 pt-4 sm:px-6 sm:pt-6 lg:pb-16">
      <div className="mb-4 flex items-center justify-between">
        <button onClick={() => router.history.back()} className="-ml-2 flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-secondary"><ArrowLeft className="h-5 w-5" />Back</button>
        <div className="flex items-center gap-1">
          <button onClick={share} aria-label="Share" className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary"><Share2 className="h-5 w-5" /></button>
          <SaveButton o={o} className="m-0" />
        </div>
      </div>

      {/* Hero */}
      <header className="rounded-2xl border bg-card p-5 shadow-soft sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <OrgAvatar name={o.company} size="lg" />
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border px-2.5 py-0.5 text-sm font-medium text-muted-foreground">{o.category}</span>
              {isNew(o) && <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-semibold text-accent-foreground">New</span>}
              {status && status !== "not-yet" && <span className={cn("rounded-full px-2.5 py-0.5 text-sm font-semibold", TONE[statusTone(status)])}>{statusLabel(status)}</span>}
            </div>
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-[34px]">{o.title}</h1>
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
              <div className="min-w-0"><span className="font-semibold">{o.company}</span><span className="text-muted-foreground"> · {destination(o.applyUrl)}</span></div>
              <Button size="sm" variant={isFollowing ? "secondary" : "outline"} onClick={() => actions.toggleFollow(o.company)}>{isFollowing ? <><Check className="h-4 w-4" />Following</> : "Follow"}</Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {o.stipend && (isPrize(o) ? <PrizeChip>{o.stipend}</PrizeChip> : <Chip>{o.stipend}</Chip>)}
              <Chip><MapPin className="h-4 w-4" />{o.mode} · {o.location}</Chip>
              <Chip tone={d.urgency === "now" ? "coral" : undefined}><Calendar className="h-4 w-4" />{d.text}</Chip>
            </div>
          </div>
        </div>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {/* At a glance */}
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {glance.map((g) => (
              <div key={g.k} className="rounded-xl border bg-card p-4 shadow-soft">
                <g.icon className="h-5 w-5 text-primary" />
                <dt className="mt-2 text-sm text-muted-foreground">{g.k}</dt>
                <dd className="mt-0.5 text-sm font-semibold leading-snug tabular">{g.v}</dd>
              </div>
            ))}
          </dl>

          <nav className="sticky top-16 z-10 flex max-w-full gap-1 overflow-x-auto rounded-full border bg-card p-1 shadow-soft">
            {nav.map(([id, l]) => <a key={id} href={`#${id}`} className="shrink-0 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">{l}</a>)}
          </nav>

          <article className="space-y-6 rounded-2xl border bg-card p-5 shadow-soft sm:p-7">
            <Section id="about" title="About">
              <p className="text-base leading-relaxed">{o.description}</p>
            </Section>

            <Section id="eligibility" title="Eligibility">
              <div className={cn("mb-3 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium", elig.all ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground")}>
                {elig.all ? <><CheckCircle2 className="h-5 w-5" />You're eligible for this</> : <>Your profile doesn't fully match — check the details below.</>}
              </div>
              <ul className="space-y-2 text-base">
                <Req ok={elig.year} label={`Year: ${yearsLabel(o)}`} />
                <Req ok={elig.branch} label={`Branch: ${o.branches.length ? o.branches.join(", ") : "Any branch"}`} />
              </ul>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">{o.eligibility}</p>
              {(o.teamSize || o.duration) && <div className="mt-3 flex flex-wrap gap-2">{o.teamSize && <Chip>Team: {o.teamSize}</Chip>}{o.duration && <Chip>Duration: {o.duration}</Chip>}</div>}
            </Section>

            <Section id="apply" title="How to apply">
              <ol className="space-y-3">
                {steps.map((s, i) => (
                  <li key={i} className="flex gap-3 text-base">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">{i + 1}</span>
                    <span className="pt-0.5 leading-relaxed">{s}</span>
                  </li>
                ))}
              </ol>
            </Section>

            {(o.documents?.length || o.fee) && (
              <div className="flex flex-wrap gap-2">{o.documents?.length ? <Chip>Keep ready: {o.documents.join(", ")}</Chip> : null}{o.fee && <Chip>Fee: {o.fee}</Chip>}</div>
            )}

            <Section id="dates" title="Key dates"><Timeline o={o} /></Section>

            <p className="flex items-center gap-2 border-t pt-4 text-sm text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" />Curated by internship placement experts.</p>
          </article>
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:self-start">
          {/* Apply card — laptop */}
          <div className="hidden rounded-2xl border bg-card p-5 shadow-lift lg:block">
            <div className={cn("text-lg font-bold", d.urgency === "now" && "text-coral-deep")}>{d.text}</div>
            <div className="text-sm text-muted-foreground tabular">{o.deadline ? fmt(o.deadline) : soon ? `Opens ${fmt(o.opensAt)}` : "No deadline"}</div>
            <div className="mt-4"><ApplyAction o={o} closed={closed} soon={soon} /></div>
            <StatusLine o={o} status={status} visited={visited} />
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3"><OrgAvatar name={o.company} /><div><div className="font-semibold">{o.company}</div><div className="text-sm text-muted-foreground">{destination(o.applyUrl)}</div></div></div>
            {more.length > 0 ? <MiniList title={`More from ${o.company}`} items={more} /> : <p className="mt-3 text-sm text-muted-foreground">No other open roles from them right now. Follow to hear first.</p>}
          </div>

          {similar.length > 0 && <div className="rounded-2xl border bg-card p-5 shadow-soft"><MiniList title="Similar opportunities" items={similar} /></div>}
        </aside>
      </div>

      {/* Apply bar — phone/tablet */}
      <div className="fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-30 rounded-2xl border bg-card/95 p-3 shadow-overlay backdrop-blur lg:hidden">
        <div className="mx-auto max-w-3xl">{statusStep(status) < 1 && status !== "rejected" && <ApplyAction o={o} closed={closed} soon={soon} />}<StatusLine o={o} status={status} visited={visited} compact /></div>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return <section id={id} className="scroll-mt-32"><h2 className="mb-3 font-display text-xl font-bold">{title}</h2>{children}</section>;
}

function Req({ ok, label }: { ok: boolean; label: string }) {
  return <li className="flex items-center gap-2">{ok ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <X className="h-5 w-5 text-muted-foreground" />}{label}</li>;
}

function Timeline({ o }: { o: Opportunity }) {
  const now = Date.now();
  const pts = [
    { k: "Posted", at: o.postedAt },
    ...(o.opensAt ? [{ k: "Opens", at: o.opensAt }] : []),
    ...(o.deadline ? [{ k: "Closes", at: o.deadline }] : []),
    ...(o.eventDate ? [{ k: "Event day", at: o.eventDate }] : []),
  ];
  if (!o.deadline) pts.push({ k: "Always open", at: "" });
  return (
    <ol className="relative ml-3 space-y-4 border-l-2 border-border pl-6">
      {pts.map((p) => {
        const past = p.at && new Date(p.at).getTime() < now;
        return (
          <li key={p.k} className="relative">
            <span className={cn("absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-card", past ? "bg-primary" : "bg-border")} />
            <div className="text-base font-semibold">{p.k}</div>
            {p.at && <div className="text-sm text-muted-foreground tabular">{fmt(p.at)}{past ? " · done" : ""}</div>}
          </li>
        );
      })}
    </ol>
  );
}

function ApplyAction({ o, closed, soon }: { o: Opportunity; closed: boolean; soon: boolean }) {
  const d = deadlineLabel(o);
  if (closed || soon) return <div className="rounded-xl bg-secondary px-4 py-3 text-center text-sm font-medium text-muted-foreground">{closed ? d.text : `${d.text} · save it to get a reminder`}</div>;
  return (
    <>
      <a href={o.applyUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => applyAndLog(o, e)}
        className="flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-coral text-base font-bold text-coral-foreground transition hover:bg-coral/90">
        <span className="min-w-0 truncate">Apply on {destination(o.applyUrl)}</span> <ExternalLink className="h-4 w-4 shrink-0" />
      </a>
      <p className="mt-1.5 text-center text-sm text-muted-foreground">Opens {destination(o.applyUrl)} in a new tab</p>
    </>
  );
}

const TONE = { navy: "bg-primary text-primary-foreground", teal: "bg-accent text-accent-foreground", gold: "bg-gold/25 text-foreground ring-1 ring-gold", muted: "bg-secondary text-muted-foreground" } as const;
const RAIL = ["Applied", "Shortlist", "Interview", "Offer"];

function StatusLine({ o, status, visited, compact }: { o: Opportunity; status?: AppStatus | undefined; visited: boolean; compact?: boolean }) {
  const step = statusStep(status);
  const cur = status && status !== "not-yet" ? status : "none";
  const change = (v: string) => {
    actions.setStatus([o.id], v === "none" ? null : (v as AppStatus));
    toast.success(v === "none" ? "Status cleared" : `Marked as ${statusLabel(v as AppStatus).toLowerCase()}`);
  };
  return (
    <div className={cn("space-y-3 text-sm", compact ? "mt-2 border-t pt-2 first:mt-0 first:border-t-0 first:pt-0" : "mt-4 border-t pt-4")}>
      <label className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground">Your status{cur === "none" && visited ? " · visited" : ""}</span>
        <select value={cur} onChange={(e) => change(e.target.value)} aria-label="Your application status"
          className="h-10 rounded-full border bg-card px-3 text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
          {STATUS_OPTIONS.map((x) => <option key={x.v} value={x.v}>{x.l}</option>)}
        </select>
      </label>
      {!compact && step >= 0 && (
        <ol className="flex items-center" aria-label={`Stage: ${statusLabel(status)}`}>
          {RAIL.map((l, k) => (
            <li key={l} className="flex flex-1 flex-col items-center gap-1 last:flex-none">
              <div className="flex w-full items-center">
                <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", k <= step ? (k === 3 ? "bg-gold" : "bg-teal-deep") : "bg-border")} />
                {k < 3 && <span className={cn("h-0.5 flex-1", k < step ? "bg-teal-deep" : "bg-border")} />}
              </div>
            </li>
          ))}
        </ol>
      )}
      {!compact && step >= 0 && <div className="flex justify-between text-xs text-muted-foreground">{RAIL.map((l) => <span key={l}>{l}</span>)}</div>}
    </div>
  );
}
function MiniList({ title, items }: { title: string; items: Opportunity[] }) {
  return (
    <div className="mt-1">
      <h3 className="mb-2 mt-3 text-sm font-semibold text-muted-foreground">{title}</h3>
      <ul className="divide-y">
        {items.map((x) => (
          <li key={x.id}>
            <Link to="/opportunities/$id" params={{ id: x.id }} className="flex items-center gap-3 py-2.5 hover:opacity-80">
              <OrgAvatar name={x.company} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{x.title}</div>
                <div className="truncate text-sm text-muted-foreground">{x.company} · {deadlineLabel(x).text}{x.deadline ? ` · ${fmtDay(x.deadline)}` : ""}</div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
