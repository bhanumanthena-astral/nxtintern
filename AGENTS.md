<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Frontend-only demo: seed data lives in src/lib/data.ts and src/lib/seed.ts; mutable state uses localStorage stores (src/lib/store.ts, src/lib/demo-stores.ts) so the backend can replace them later.
- Portal switcher lives in src/components/AppHeader.tsx; each portal is a top-level route (/, /validator, /institution, /admin); validator and admin are layouts using PortalShell.
- Student portal navigation is four fixed tabs (Home, Explore, My Applications, My Story) defined in src/components/StudentNav.tsx (top menu on laptop via AppHeader, bottom bar on phone); the notice carousel (NoticeCarousel, shown above the Home board) lives in src/components/NoticeBoard.tsx backed by noticesStore; dashboard sectioning and deadline wording live in src/lib/data.ts (dashboardSections, deadlineLabel) so screens never re-derive them.
- Student Home is a two-zone board: left column (ProfileCard, FollowUps) and right TimeframeBoard whose columns come from dashboardSections via toColumns, so each item still appears once; the Home profile % comes only from storyChecks in src/lib/story.ts (same as My Story) and streak rules live in src/lib/profile.ts.
- Student form-fill data (for future auto-fill agents) comes only from `agentProfile()` in src/lib/story.ts; My Story (/profile) edits it, Profile and settings (/account) holds alerts — keeps one agent-facing contract.
- College tagging (roster email → coupon code → email domain → Independent) lives only in src/lib/college-tagging.ts (pure) and src/lib/college-join.ts (store writes); sign-up and Profile and settings both call it so tagging stays consistent.
- Super Admin analytics math (date ranges, previous-period deltas, weekly bucketing) lives only in src/lib/analytics.ts; pages pass a range and never re-sum seed data.
- Student screens read opportunities via useAllOpportunities() in src/lib/live-opps.ts (seed + manual entries + validator approvals, with auto-closed items closed) so admin actions reach students.
- Scraper engines (src/routes/admin.engines.tsx) are config only; API keys for Perplexity/Gemini/etc. must be stored server-side when the backend lands, never in the browser.
- Institution Admin per-student metrics, filters, sorting and export rows live only in src/lib/institution.ts (pure); useInstRows() in src/lib/institution-data.ts merges seeded SRM AP students with the browser student so every Institution page reads one list.
- Validator review rules (required vs recommended checks, completeness, flags, queue filters, diffs) live only in src/lib/review.ts (pure); the check screen, queue and bulk approve all call it so posting rules stay identical.
- Study stage is stored in Student.year: 0 = before college, 1-4 = college year, 5 = after college; labels come only from stageLabel()/STAGES in src/lib/data.ts. Unmatched (B2C) sign-ups are tagged to the NextIntern University college record so they see every opportunity.
- Signed-out visitors at / see the static landing page in public/landing (iframe); its buttons postMessage `ni-auth` to the app, which opens AuthSheet (src/components/auth/AuthSheet.tsx) — the only sign-up/log-in UI; /login just redirects to /?auth=. Sign-in arms homeBuild (src/lib/home-build.ts) so Home plays its build-up once; its order comes from build-step --d delays in index.tsx and per-column/card --c/--i vars in TimeframeBoard. Apply buttons go through applyAndLog(o, e), which blocks with ApplyGateDialog when basicsMissing() in src/lib/story.ts is non-empty.
- Manual postings may carry `audience` (college name + optional named batches); student visibility is decided only by visibleTo() in src/lib/live-opps.ts inside useAllOpportunities(); admin/institution views use useEveryOpportunity(). Validators have one Reject action; reasons and the source-issue subset live in REJECT_REASONS/SOURCE_ISSUE_REASONS in src/lib/seed.ts.
- Company-checked listings live in src/lib/verified-opps.ts (ids `c-…`, `account` set) and show only to the login in src/lib/verified-account.ts, which sees nothing else; visibleTo() enforces both directions. Admin and institution views (useEveryOpportunity) leave them out.
- Presentation demo journey lives only in src/lib/demo-seed.ts; src/lib/store.ts installs it on first browser load with a versioned one-time migration, preserving later edits and explicit logout; resetDemo remains optional so every portal starts from one consistent presentation state.
