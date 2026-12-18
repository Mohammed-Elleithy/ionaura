# Ionaura roadmap: checklist of the "IONAURA additions" document

Status: ✅ done · 🟡 partly done · ⬜ not started · ⏸ on hold (needs AI budget, a pilot school or a third party)
Last reviewed: 18 December 2026. Order of work follows the document's Part 13 priorities and Part 16 milestones.

## Part 1. Identity and positioning
- 🟡 1 Four pillars Learn / Assess / Teach / Improve: features exist; the public site does not yet present them as pillars or use the headline "Better teaching. Smarter learning. Measurable progress."

## Part 2. Public website
- ⬜ 2 Homepage with hero, audience selection, demo, benefits, how it works, privacy, FAQ, CTAs (today the homepage is the sign-in page)
- 🟡 3 Audience pages: Schools ✅ (EN/PT/ES) · Teachers ⬜ · Students ⬜ · Parents ⬜
- 🟡 4 Demonstration centre: demo mode exists in code but not on the live site; no registration-free demo or 2–3 minute tour yet

## Part 3. Teacher experience
- ✅ 5 Teacher dashboard: classes, Today panel (joins, messages, approvals), quick actions · ⬜ customisable widgets, outstanding-marking count
- 🟡 6 Classes: create, codes, approval, co-teachers (database only), roster/join slips, delete ✅ · ⬜ CSV import, transfer between classes, archive, export class list, co-teacher button
- 🟡 7 Homework: question bank, mixed/personalised, deadlines, materials/attachments, challenges ✅ · ⬜ Foundation/Standard/Challenge versions, time limits, scheduling, reuse/copy, PDF/Word to questions (⏸ AI)
- 🟡 8 Marking: automatic marking ✅ · self-marking with teacher override ✅ · ⏸ AI-assisted script marking · ⬜ saved comment bank, rubrics, moderation/second marking
- 🟡 9 Exam analysis: marks grid, grades, class stats, topic and question analysis, predictions ✅ · ⬜ spreadsheet import of marks, comparing two mocks, comparing classes
- ⏸ 10 Resource studio / AI lesson planner (materials upload ✅)
- 🟡 11 Workload: report drafts, feedback sheets, cover lessons ✅ · ⬜ intervention recommendations, parent-meeting summary

## Part 4. Student experience
- ✅ 12 Student dashboard (Today, homework, progress, materials, calendar, messages)
- 🟡 13 Personalised revision: revision plan, fix-my-mistakes, covered topics ✅ · ⬜ diagnostic test, spaced repetition schedule
- ✅ 14 Interactive learning: simulators, labelling, graphs, 16 interactive practicals · ⬜ flashcards, worked examples
- ⏸ 15 AI study assistant
- 🟡 16 Exam preparation: exam builder, timed papers, mark schemes, examiner tips ✅ · ⬜ full mock with grade boundaries
- ✅ 17 Motivation: aura, ranks, streaks, house points, challenges, class race · ⬜ topic mastery badges, weekly goals

## Part 5. Parents
- ✅ 18 Parent portal (homework, progress, results, challenges) · ⬜ strengths/weak topics, reports
- ⬜ 19 Parent-friendly explanations ("understands X, finding Y difficult")
- 🟡 20 Parent–teacher messages ✅ · ⬜ meeting requests, working-hour controls
- ⬜ 21 Parent notifications (email)
- 🟡 22 Transparency: privacy and trust pages ✅ · ⬜ notification preferences

## Part 6. Schools
- 🟡 23 School dashboard: overview, teachers, approvals, settings ✅ · ⬜ students, analytics, billing
- 🟡 24 Departments: side-by-side view ✅ · ⬜ curriculum coverage across classes, export
- ⬜ 25 Whole-school analytics
- 🟡 26 Assessment coordination: school calendar ✅ · ⬜ shared assessments and grade boundaries
- ✅ 27 Multi-school separation (row-level security, school domains)
- ⏸ 28 Integrations (SSO, MIS, Google/Microsoft)

## Part 7. Security, privacy, safeguarding
- 🟡 29 GDPR: privacy notice EN/PT/ES, EU storage ✅ · ⬜ data export/delete buttons, DPA template
- ✅ 30 Security: RLS, server-checked scores, rate limits, private files, backups (restore-tested nightly) · ⬜ audit log of staff actions
- ✅ 31 AI governance statement (no AI in use)
- ✅ 32 Trust centre (EN/PT/ES)
- ✅ 33 Safeguarding: no student-to-student chat, reports, school oversight · ⬜ report review screen for school admins

## Part 8. Design and accessibility
- 🟡 34–36 Design system, responsive, accessibility: consistent styles, mobile layouts, keyboard use ✅ · ⬜ full accessibility audit
- ✅ 37 Multilingual: EN / PT-PT / ES interface, public pages and emails · ⬜ translated revision guides
- 🟡 38 Performance: static site, cache-busting ✅ · ⬜ monitoring

## Part 9. Differentiators
- ⬜ 39 Misconception engine (rule-based first, no AI)
- ⬜ 40 Intervention planner
- 🟡 41 Curriculum intelligence: covered-topics tracker ✅
- ⏸ 42 AI exam paper generator (non-AI random paper builder ✅)
- ✅ 43 Progress prediction with evidence and confidence
- ⬜ 44 Teacher collaboration hub · ⏸ 45 School benchmarking

## Part 10. Commercial
- ⏸ 46 Subscriptions · 🟡 47 Pilot programme (free pilot ✅ on Schools page) · ⬜ 48 ROI calculator

## Part 11. Technical
- ✅ 49 Database (Postgres, RLS, migrations) · ✅ 50 Backend (Supabase RPCs)
- ✅ 51 Automated tests (GitHub Actions, browser tests on every change)
- 🟡 52 Developer infrastructure (backups, CI) · ⬜ staging site

## Parts 12–15
- 53 Wishlist: reviewed; items folded into the sections above
- 54 Priority 0: ✅ except staff audit log
- 55 Priority 1: ✅
- 56 Priority 2: 🟡 (next: misconceptions, interventions)
- 57 Priority 3: 🟡 · 58 Priority 4: ⏸
- 59–64 Procurement readiness: 🟡 trust/privacy pages ✅ · ⬜ DPA template, onboarding guide
- 65 KPIs: ⬜ simple usage dashboard for the owner

## Part 16. Milestones
1 ✅ audit · 2 ✅ hardening · 3 🟡 teacher workflow (needs live walk-through) · 4 🟡 student workflow (needs live walk-through) · 5 🟡 academic intelligence · 6 🟡 parents and schools · 7 ⬜ pilot
