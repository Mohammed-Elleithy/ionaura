# Ionaura roadmap: checklist of the "IONAURA additions" document

Status: ✅ done · 🟡 partly done · ⬜ not started · ⏸ on hold (needs AI budget, a pilot school or a third party)
Last reviewed: 18 December 2026. Order of work follows the document's Part 13 priorities and Part 16 milestones.

## Part 1. Identity and positioning
- 🟡 1 Four pillars Learn / Assess / Teach / Improve: features exist; the public site does not yet present them as pillars or use the headline "Better teaching. Smarter learning. Measurable progress."

## Part 2. Public website
- 🟡 2 Homepage: headline, audience cards, demo/sign-up/school-demo CTAs, how it works, safety, FAQ ✅ (below the sign-in box), screenshots ✅ · testimonials: feedback with permission to quote, owner chooses what shows, students always anonymous ✅ · ⬜ pricing
- ✅ 3 Audience pages: Schools, Teachers, Students, Parents (EN/PT/ES)
- 🟡 4 Demonstration centre: no-sign-up demo at /demo/ with made-up data for student, teacher, school and parent ✅ · guided tour for every role and demo ribbon (switch role, restart) ✅

## Part 3. Teacher experience
- ✅ 5 Teacher dashboard: classes, Today panel (joins, messages, approvals), quick actions · written answers to check count in Today ✅ · customisable panels (show or hide, saved per device) ✅
- ✅ 6 Classes: create, codes, approval, roster/join slips, delete ✅ · move students between classes ✅, archive/restore ✅, co-teacher by email ✅ (CSV class-list upload ✅, class list CSV export ✅)
- ✅ 7 Homework: question bank, mixed/personalised, deadlines, materials/attachments, challenges, reuse in another class ✅ · Foundation/Standard/Challenge levels by command word ✅ · scheduling (show to students from a date) ✅ · time limits (start screen, countdown, auto hand-in) ✅ · ⏸ PDF/Word to questions (needs AI)
- ✅ 8 Marking: automatic marking ✅ · self-marking with teacher override ✅ · ⏸ AI-assisted script marking · saved comment bank ✅ · rubrics ("what earns the marks" per question, on the grid and feedback sheets) ✅ · second marking (sample, blind entry, agreement stats) ✅
- ✅ 9 Exam analysis: marks grid, grades, class stats, topic and question analysis, predictions ✅ · comparing two assessments (class, topics, students, CSV) ✅ · spreadsheet import of marks (paste from Excel/Sheets or CSV, name matching) ✅ · comparing classes (teacher "Compare my classes", chapters by class in school and department views) ✅
- ⏸ 10 Resource studio / AI lesson planner (materials upload ✅)
- ✅ 11 Workload: report drafts, feedback sheets, cover lessons ✅ · intervention suggestions ✅ (Who needs help) · parents' evening sheet (one page: numbers, assessments, strengths, talking points, next steps) ✅

## Part 4. Student experience
- ✅ 12 Student dashboard (Today, homework, progress, materials, calendar, messages)
- 🟡 13 Personalised revision: revision plan, fix-my-mistakes, covered topics ✅ · quick check-up diagnostic (one question per covered topic, lists topics to revise) ✅ · spaced repetition (fixed mistakes come back after 3, 7 and 21 days) ✅
- ✅ 14 Interactive learning: **3D lab (#m3d): 31 models that turn, open and move, each with labels, Find it and Name it quizzes (23 Dec)** · pictures that match every practical question (labfix.js) ✅ · simulators, labelling, graphs, 16 interactive practicals · flashcards (166 cards, all 11 chapters, progress saved) and worked examples (23, step-by-step reveal) ✅ · ⬜ more worked examples as new chapters are added
- ⏸ 15 AI study assistant
- ✅ 16 Exam preparation: exam builder, timed papers, mark schemes, examiner tips, full mock exam (Section A MCQ + Section B structured, real timing, estimated grade, mock history) ✅
- ✅ 17 Motivation: aura, ranks, streaks, house points, challenges, class race · topic mastery badges (gold/silver/bronze per topic, new-badge toast, on student, teacher and parent reports) ✅ · weekly goals on the student home page ✅

## Part 5. Parents
- ✅ 18 Parent portal (homework, progress, results, challenges, strengths and topics to practise, topic badges) ✅ · term reports shared with parents and the student (teacher chooses, printable) ✅
- ✅ 19 Parent-friendly summary on the child page (EN/PT/ES)
- ✅ 20 Parent–teacher messages ✅ · meeting requests (parent suggests times, EN/PT/ES) ✅ · teacher working hours shown in conversations ✅
- ✅ 21 Parent notifications (email): weekly parent summary (Sunday 17:00 UTC) and new-message alerts built and live (v20), trilingual, no message text in emails · switched on 18 Dec 2026 (Brevo key in Supabase Vault as `brevo_api_key`, sender in `brevo_sender`; test email accepted by Brevo) ✅
- ✅ 22 Transparency: privacy and trust pages, DPA template, email preferences on My account ✅

## Part 6. Schools
- 🟡 23 School dashboard: overview, teachers, approvals, settings, all-students list with search, analytics ✅ · ⏸ billing
- ✅ 24 Departments: side-by-side view ✅ · curriculum coverage across classes ✅ · CSV export of the overview ✅
- ✅ 25 Whole-school analytics: totals, weekly activity, by subject, by class, weakest topics, CSV export
- ✅ 26 Assessment coordination: school calendar ✅ · reuse an assessment (questions, rubric, boundaries) across classes ✅ · school-wide common assessments (share, use in any class, school sees classes side by side with grade spread) ✅
- ✅ 27 Multi-school separation (row-level security, school domains)
- ⏸ 28 Integrations (SSO, MIS, Google/Microsoft)

## Part 7. Security, privacy, safeguarding
- 🟡 29 GDPR: privacy notice EN/PT/ES, EU storage ✅ · My account page: download my data, change password, deletion request ✅ · DPA template (EN/PT/ES) ✅
- ✅ 30 Security: RLS, server-checked scores, rate limits, private files, backups (restore-tested nightly) · activity log of staff actions for schools and owner ✅
- ✅ 31 AI governance statement (no AI in use)
- ✅ 32 Trust centre (EN/PT/ES)
- ✅ 33 Safeguarding: no student-to-student chat, reports, school oversight · report review screen for school admins (who sent, who reported, reason, whole conversation, review note in activity log) ✅

## Part 8. Design and accessibility
- ✅ 34–36 Design system, responsive, accessibility: consistent styles, mobile layouts, keyboard use ✅ · automated WCAG 2 A/AA check (axe-core, test t56) clean on public pages and all role screens ✅ · ⬜ manual screen-reader pass
- ✅ 37 Multilingual: EN / PT-PT / ES interface, public pages and emails · revision guides stay in English on purpose (Cambridge exams are sat in English; the interface around them is translated)
- ✅ 38 Performance: static site, cache-busting ✅ · uptime monitoring every 30 minutes (site + database, GitHub emails on failure) ✅

## Part 9. Differentiators
- 🟡 39 Misconceptions: shared wrong answers on multiple-choice questions ✅ · shared wrong numbers and words on typed and drag-and-drop questions ✅ (free-text self-marked answers: ⏸ needs AI)
- ✅ 40 Intervention planner: Who needs help ✅ · intervention records with before/after outcome ✅
- 🟡 41 Curriculum intelligence: covered-topics tracker ✅
- ⏸ 42 AI exam paper generator (non-AI random paper builder ✅)
- ✅ 43 Progress prediction with evidence and confidence
- ✅ 44 Teacher collaboration hub (school library: share homework sets, links and notes; use in any class in one click) · ⏸ 45 School benchmarking

## Part 10. Commercial
- ⏸ 46 Subscriptions · 🟡 47 Pilot programme (free pilot ✅ on Schools page) · ✅ 48 ROI calculator (Schools page, EN/PT/ES, editable assumptions)

## Part 11. Technical
- ✅ 49 Database (Postgres, RLS, migrations) · ✅ 50 Backend (Supabase RPCs)
- ✅ 51 Automated tests (GitHub Actions, browser tests on every change)
- 🟡 52 Developer infrastructure (backups, browser CI, database CI that builds from every migration and exercises every table) ✅ · ⬜ staging site

## Parts 12–15
- 53 Wishlist: reviewed; items folded into the sections above
- 54 Priority 0: ✅
- 55 Priority 1: ✅
- 56 Priority 2: 🟡 misconceptions and interventions ✅, AI parts ⏸
- 57 Priority 3: 🟡 · 58 Priority 4: ⏸
- 59–64 Procurement readiness: 🟡 trust/privacy pages ✅ · DPA template (EN/PT/ES) ✅, onboarding guide
- 65 KPIs: ✅ usage dashboard for the owner (schools, users, weekly activity, by school; counts only)

## Part 16. Milestones
1 ✅ audit · 2 ✅ hardening · 3 🟡 teacher workflow (needs live walk-through) · 4 🟡 student workflow (needs live walk-through) · 5 🟡 academic intelligence · 6 🟡 parents and schools · 7 ⬜ pilot

## Plans (19 Dec 2026; packages on the Schools page, no prices published)

- Pilot: everything free until July 2027. Students and parents never pay.
- Teacher (free): 1 class, up to 30 students; one free teacher per school (shared by school email domain).
- Teacher Pro (paid by a teacher, only when their school has no plan): up to 4 classes, own classes only.
- Department (school): up to 8 classes, all teachers, parents, reports, library.
- Whole school: unlimited, all features.
- Balance: 3 Teacher Pro ≈ 1 Department, so a school package is always better value once several teachers use it; Pro months refunded if the school joins.
- Enforcement is built (migration v33: `my_allowance`, class trigger) but OFF until `app_settings.billing_enforced = 'true'`.

## Switch on later (paused until there is income)

These are built or planned but deliberately switched off. Nothing here costs anything while it is off.

| Feature | State | What switching it on needs | Rough running cost |
|---|---|---|---|
| AI marking of paper scripts | Built (`supabase/functions/mark-script`, button shows "ready to switch on") | An Anthropic API key stored as a Supabase Edge Function secret, deploy the function, set `ai.markScript: true` in config.js | about €0.05 per script |
| AI study assistant, lesson planner, exam paper generator, PDF/Word to questions | Planned (§10, §15, §42) | Same AI key; then build | pay per use |
| Free-text written-answer patterns | Planned (§39) | AI key | pay per use |
| School subscriptions and billing | Planned (§23, §46) | A Stripe account in your name, prices agreed, invoices with Portuguese/Spanish VAT | Stripe fees only (about 1.5% + €0.25 per card payment in the EU) |
| Staging site | Optional (§52) | A second free Supabase project, created by the owner | free |
| SSO / MIS integrations | Planned (§28) | A pilot school that asks for it | free–low |

To switch any of these on: tell Claude which one; Claude prepares everything and gives step-by-step links for the parts only the owner can do (keys, payments, accounts).


## Additions 2 (19 Dec 2026, from IONAURA_additions_2.docx)
- ✅ Ionaura Challenge 2 (19 Dec, after Mo's feedback: v1 was slow, joins got lost, modes not exciting): rebuilt as self-paced, timed games run through the database (migration v38): Treasure Lab (chests: gold/double/steal/swap/lose, kind mode), Power Plant (upgrades shop), Atom Race (first to N), Class Boss (shared HP). Instant create, joins saved to the DB, server-checked answers, live leaderboard + event feed, chiptune music per mode with volume. To do later: bigger searchable question bank, team mode, more modes.
- (superseded) Ionaura Challenge v1: 6 modes — Quickfire, Streak, Class Boss, Atom Race, Team Battle, Lab Mystery (small flask bonus, knowledge still wins). Join by code/QR, original Ionling avatars, optional nicknames, lobby music, countdown, calm mode, podium, hardest questions → follow-up homework. Migrations v34–v36.
- ✅ Teacher question sets for any subject (editor + paste import, share with school, copy a colleague's set), usable in live games. Migration v37.
- ✅ Solo challenge for students (practice vs the clock, personal best, answers count as practice).
- ✅ Homework played as a game (multiple-choice only, hands in automatically, carries on if interrupted).
- ⏳ Later: question sets inside homework and assessments.

## 20 Dec 2026
- ✅ Speed: profile + owner check in parallel, no network getUser, profile remembered on the device (checked quietly after drawing), 20 s in-memory read cache cleared by any change, Supabase preconnect, fonts non-blocking, service worker for versioned files. Logged-in reload: all class data in ~0.8 s.
- ✅ School email domains checked.
- ✅ Students without email (migration v40): teacher types names → accounts + printable login cards (username, 6-char code, QR). Code stored as bcrypt; 5 wrong tries = 15 min lock; each login sets a new random password; teacher can reset code, sign out everywhere, delete; no email ever sent to hidden addresses. Tested live end to end.
- ✅ New look preview ("Aura", inspired by exercises.lol): Account → New look, or ?look=aura. Classic stays default until Mo approves.
- ✅ 20 Dec: night design is the default for everyone (classic in Account → Design). tools/aura_overrides.py runs on every bump and makes dark versions of any light hard-coded box. Next: restyle the public pages (schools, about, guides) to match.

## Additions 3: pre-launch master plan (received 20 Dec 2026), status
Legend: ✅ done and tested · 🟡 partly there · ⏳ to do (Claude) · 👤 needs Mo

**P0 launch blockers**
- Workflows: ✅ ~75 automated browser checks + database tests on every change · 👤 live run-through with real accounts on phones/iPhone/Safari/whiteboard · ⏳ slow-network and refresh-during-game tests
- ✅ School isolation proven by test (every table + key functions; mutation-checked) · ✅ RLS everywhere · ✅ login card lockout · 🟡 audit log, safeguarding reports, data export exist · ⏳ verified school-data deletion flow · ⏳ breach + data-request procedures (documents)
- 👤 Staging: a second free Supabase project (Mo creates it; Claude wires it up) · 👤 backups: Supabase Free has daily backups but no self-restore; test restore needs the DB password in a GitHub secret (Mo types it) · ✅ rollback = git revert + migrations are additive
- ✅ Public site: new headline + Learn/Assess/Teach/Improve, Features, FAQ, Contact, Terms (draft: Mo to have it checked), Status, share image, metadata, sitemap fixed; EN/PT/ES · 👤 professional email (e.g. hello@ionaura.app forwarding) · ⏳ short videos/GIFs
- ✅ Onboarding: teacher getting-started checklist, guided tours per role, login cards + CSV import, demo for every role, help panel with FAQ/status/contact · ⏳ school admin onboarding guide
- ✅ Accessibility settings (text size, easy-to-read font, reduce motion), extra time per student, calm game mode · 👤 manual screen-reader test
**P1 next**
- 🟡 Mastery by objective, misconception engine, staged hints · 🟡 games→academic records (follow-up homework done) · ⏳ team games, image questions in games
- ✅ Random student picker, exit tickets · ⏳ live polls · 🟡 PDF exports (print) · ⏳ Excel exports everywhere
- 👤 Google/Microsoft sign-in (needs Google Cloud + Azure app registration by Mo) · ⏳ CSV class export
**Not building yet** (per plan §14): MIS replacement, attendance/behaviour, AI tutor before content, marketplace, student-to-student chat.

## Work queue for each session (top first; tick off and move on)
Rule: one finished, tested, pushed chapter (or feature) per session. Read HANDOFF.md and CURRICULUM.md first. The order rotates Biology → Chemistry → Physics so all three sciences grow together. Mo asked (22 Dec) that nothing in the curriculum is missed, so B7 is no longer held back.
1. ✅ P2 Energy, work and power: 59 questions (19 MCQ, roller-coaster and stair-climb structured questions, 9 new diagrams, skate-ramp and stair-power simulators), 17 flashcards, 7 worked examples (22 Dec)
2. ✅ B7 Transport: 60 questions (20 MCQ; potometer, heart-rate and blood-vessel structured questions), 10 diagrams, potometer simulator and heartbeat simulator, 24 flashcards, 4 worked examples, 3 practicals (potometer, stain, exercise and heart rate) with 2 new virtual labs, Paper 6 potometer set; t98 (22 Dec)
4. ✅ P3 Thermal physics (53 questions; t100)
5. ✅ B8 Diseases and immunity (40; t100)
6. ✅ C8 The Periodic Table (42; t100)
7. ✅ P4 Properties of waves (50; t101)
8. ✅ B9 Gas exchange and respiration (39; t101)
9. ✅ C9 Metals (41; t101)
10. ✅ P5 Electricity and magnetism (40; t102)
11. ✅ B10 Coordination and response (38; t102)
12. ✅ C10 Chemistry of the environment (39; t102)
13. ✅ P6 Electric circuits (39; t103)
14. ✅ B11 Reproduction (38; t103)
15. ✅ C11 Organic chemistry (39; t103)
16. ✅ P7 Electromagnetic effects (38; t104)
17. ✅ B12 Inheritance (38; t104)
18. ✅ C12 Experimental techniques and chemical analysis (38; t104)
19. ✅ P8 Nuclear physics (38; t105)
20. ✅ B13 Variation and selection (38; t105)
21. ✅ P9 Space physics (38; t105)
- 27 Dec: B13 film repaired after the owner's review (film_v42.js, 22 min, 83 scenes). STOP (27 Dec): B13 approved, B4 is made new. 30 Dec: he said continue; B5 is made new. The main chat makes the films (the nightly chat does not). 31 Dec: B11 (film_v47.js) and B12 (film_v48.js) are made new. Next: B1, B6 to B10, then look at B2, B3, B14, B15 again.
- 26 Dec: B3 film made new (film_v44.js, 10 min 28 s, 48 scenes).
- 26 Dec: B2 film made new (film_v43.js, 15 min 31 s, 47 scenes).
22. ✅ B14 Organisms and their environment (37; t106)
23. ✅ B15 Human influences on ecosystems (39; t106)
24. ✅ Top-ups: C1 39, C4 40, B3 40, B4 41; hints added to all older explain questions (22 Dec)
24a. ✅ Coverage audit of all 36 chapters against the 0654 syllabus: 21 questions added (22 Dec, notes in CURRICULUM.md)
24b. ✅ Behaviour points (v50, 22 Dec): teacher gives to one or many students, school edits the reasons, student/parent/school see them, take back keeps the record; t97 + DB tests
24c. ✅ (sets: Biology 14, Chemistry 11, Physics 11; 67 practicals) Later: More Paper 6 sets (aim for 8 per subject) and virtual labs that let students do every step by hand (pour, heat, read, record)
24d. ✅ Teacher view of "I don't understand" presses (Progress > Didn't understand; v75, t107)
24d2. ✅ Set a full exam paper for a class (Homework > Set a full exam paper; v76, t108)
24e. ✅ Installable app for all four roles (pwa.js, sw.js, manifest.webmanifest, t113, t114): bottom menu on phones, Get the app page, offline practice and homework, answers sent later with their own time (v79)
26. ✅ Paper 6 sets for B3, B5, B6, C1, C3, C4, P2 (14 new, 50 in all, every chapter covered, t115); the results table now stays visible next to every part
27. ✅ Hands-on labs (bench.js, t117): nine experiments where the student plans, measures, reads the instruments, calculates and concludes: spring, pendulum, wire resistance, osmosis, lipase, pondweed, cooling curve, lens, titration. Small PT/ES labels (t116)
28. ✅ Four more hands-on labs (13 in all): potometer with repeats and an odd result, two cans, copper electrolysis, density. 💡 Later: salts, food tests, ion tests
30. ✅ Demo opens as fast as the log-in page (seeded when the lessons arrive) · Two "unknown sample" labs in bench.js: food tests, identifying salts (15 hands-on labs)
31. ✅ Three more hands-on labs (22 in all, t117): refraction in a semicircular block (read the protractor, refractive index), catalase and pH (foam height on a ruler, repeats, % of the rate at pH 7), metals with dilute acid (gas syringe, order of reactivity; a skipped sandpaper step slows the metals). Public pages say 22 (23 Dec)
32. ✅ Four more hands-on labs (26 in all, t117; 23 Dec): amylase and starch (iodine every 30 s, boiled control), displacement (four unknown metals), heating ice, series and parallel circuits. 💡 Next if wanted: chlorine/bromine/iodine (c8-halo), limewater breath (b9-lime), electromagnetic induction (p7-ind), quadrats (b15-quad)
33. ✅ Four more hands-on labs (30 in all, t117; 23 Dec): halogen displacement (three unknown halogen bottles, nine tubes, too much halogen hides the result), limewater and breath (stop the clock when it turns cloudy; inspired air stays clear), making electricity with a magnet (read a centre-zero meter, sign shows direction), quadrats (random coordinates on two tapes, count daisies with the two-sides rule; biased placing or counting every edge plant raises the estimate). bench.js: tt.btn/tt.cap for timed labs, gl (short bar labels) and gz (show 'no change' as 0) for bar charts
34. ✅ Hands-on lab for testing gases (41 labs in all, t117; 23 Dec): four unknown gases (from hydrogen, oxygen, carbon dioxide, ammonia, chlorine), lighted splint, glowing splint, limewater and damp red litmus on each; dry litmus paper, or taking the bungs out too early (hydrogen and ammonia escape), makes tests fail. Public pages say 41
24f. ⏳ Store builds and notifications: see APP_STORES.md (needs Mo's developer accounts)
25a. ✅ Live polls in class (v77, t109) · Weekly homework plan (Homework > Weekly plan, t110)
25. ✅ Team mode for Ionaura Challenge (v78, t111) · School guide (school-guide.html, built by tools/school_guide.py) · Staged hints (t112)

- DONE 24 Dec: every chapter (36) has a film, and each film was compared with its chapter list. Labels and arrows for all films are in film_l.js (24 Dec). NEXT for films: rebuild the difficult ideas like half-life (film_n25.js: count together, before and after, worked example): DONE: moles (film_n26), electrolysis (film_n27), meiosis and genetic crosses (film_n28). DONE too: osmosis (film_n29), motor and transformer (n30), current and voltage (n31), collisions and redox (n32), forces with numbers (n33), circuits (n34), waves and lenses (n35), energy diagrams (n36). Missing scenes are in film_z1.js (IonFilm.Z[id] adds them when the film loads). 24 Dec evening: P1 Motion rebuilt in the new real style (film_v1.js, see HANDOFF "New style of films"); P4 (film_v2.js) and P2 (film_v3.js) done too; next P5, P6, P7, P3, P9, P8, then chemistry and biology.

35. ✅ Film for B11 Reproduction, 'Making new life' (24 Dec, t148): 14 shots, 5:09, every section (strawberry runners and clones, gametes and fertilisation, the flower taken apart, a bee pollinates and a pollen tube grows, wind-pollinated grass, a seed germinating in cut-away soil, sperm and egg cell adaptations, puberty and a 28-day cycle with the lining of the uterus, HIV); voice, music and thumbnail. Made in the old style (one picture per shot): to be redone in the new style with the other old films.
36. ✅ Two more hands-on labs (43 in all, t117; 24 Dec 04:35): agar cubes (B2, three cube sizes in acid, the pink fades from the outside in with a cut-open close-up, stop the clock when no pink is left, surface area : volume calculation, graph of mean time) and temperature changes (C5, four reactions in a polystyrene cup, read the start and the highest/lowest temperature, bar chart with a fall below zero, arrows for thermal energy given out or taken in; an open beaker or reading too early makes the changes too small). Public pages say 43. Note: tests/t95.py fails at the exam calculator (it still presses the old [data-c] keys; the calculator was replaced by calc.js on 24 Dec): the test needs updating, not caused by the labs.
37. ✅ Paper 6: a second 10-mark practical set for P3, P4, P6, P7, P8 and P9 (56 sets in all: Biology 20, Chemistry 17, Physics 19; every physics chapter now has at least two). New sets: insulating a beaker (P3), refraction in a glass block (P4), resistors in parallel (P6), turns on a transformer (P7), absorbing radiation with background correction (P8), a scale model of the Solar System with planet data (P9). Each has a graph to plot, instrument readings and diagrams drawn in code; Supplement parts (refractive index, 1/R, turns ratio, why a.c.) are marked x:1. t115 (24 Dec 23:50). No SQL needed (sets are built in the browser).
38. ✅ Film C1 States of matter rebuilt in the new style (film_v10.js, 25 Dec 03:31: water molecules, heating and cooling curves, diffusion). Next film: C2.
39. ✅ Film C3 Stoichiometry rebuilt in the new style (film_v12.js, 25 Dec 04:35; 22 scenes, 10 min): molecules counted atom by atom, ion charges that add up to zero (MgCl₂, Al₂O₃), balanced equations in which the atoms fly to their new partners, state symbols, a beam balance for Ar and Mr, reacting masses, counting nails by weighing, one mole of carbon, water and salt on three balances, 24 dm³ of three gases, concentration in g/dm³ and cm³ to dm³, moles in an equation, the limiting reactant. Every sentence was checked with the speech recogniser (three were spoken again). New: tools/voice_setup.sh sets up the voice and music tools in a fresh container. Next film: C4.

40. ✅ B14 top-up, 39 → 52 questions (25 Dec 23:40): a pond food web with five trophic levels (Paper 4 set of five parts: tertiary and quaternary consumer, longest chain, 9% energy transfer, why few herons, what happens when the snails die), leaf bags in soil with two mesh sizes (Paper 6 data set: plot, 78% mass lost, why earthworms speed it up, why dry the leaves, control variable), an Extra pyramid of numbers, and two misconception questions (plants respire too; fewer spiders than grasshoppers). Three new diagrams drawn in code. B4 and B6 now have 14 multiple-choice questions each (boiled amylase, how bile helps lipase). Every chapter now has at least 40 questions and 14 multiple-choice questions. SQL: migration_v101.sql.

41. ✅ Film B14 'Nothing is wasted' made new with real-looking nature (film_v41.js, 26 Dec 03:30; 19 scenes, about 10 min): a young oak where a caterpillar eats a leaf and a great tit lands and eats it, the fox standing still while arrows show its heat, energy 10 000 → 1000 → 100 → 10 kJ on a board, wheat for people against cows, a food web with the rats removed, introduced rats on an island, overharvesting, the forest floor with fungus threads, mushrooms and bacteria, carbon followed from the air into an oak leaf, a box of 2500 air particles with one carbon dioxide (0.04 %), coal in a rock face, combustion in a town, a felled forest, the whole cycle. New voice, music and cover picture; t150, t152 pass. Next biology film to make new: B13.

42. ✅ C10 top-up, 43 → 59 questions (26 Dec 04:35): nitrogen monoxide made from the air in a hot engine (cut-away cylinder), particulates, a Paper 4 set on flue gas desulfurisation (tower diagram with sulfur dioxide in and out: acid rain, 95% removed, neutralisation, why a fine spray, other ways), a Paper 6 data set of rain pH downwind of a power station (plot, pattern, distilled water, pH meter), the greenhouse effect in four numbered steps (label question), one change that helps both climate and acid rain, an Extra match on substances in river water. New catalytic converter simulator (CATSIM: warm the converter and watch 2CO + 2NO become 2CO₂ + N₂; atoms are counted correctly), a new Paper 6 set 'Acid rain near a power station' (57 sets: Chemistry 18), 4 flashcards, 1 worked example. t153. SQL: migration_v112.sql.

43. ✅ P8 top-up, 45 → 60 questions (27 Dec 00:10): a Paper 4 set on a gamma sterilising plant for syringes and food (why gamma, how it kills bacteria, irradiated is not radioactive), a radiotherapy set with three beams crossing at a tumour (why several beams; why radiation both causes and treats cancer), a thorium-232 decay chain set (proton number of radium, which radiation, isotopes, neutron → proton + electron), charge of a nucleus, sorting a hospital worker's actions into time, distance and shielding, half-life from a table, and a background count set (mean, why the readings differ). New decay simulator (DECAY: press alpha, beta or gamma; the nucleus, its symbol and its path on a chart of A against Z change; it says when an isotope of an earlier nucleus appears). Three new diagrams drawn in code, 4 flashcards, 2 worked examples. t154. SQL: migration_v113.sql. Check for Mo: the 0654 list of uses (P5.2.5) names smoke alarms, food irradiation, sterilising, thickness and cancer treatment; tracers (h7) and carbon dating (y4) are not in that list and might need the Extra label.

44. ✅ B12 top-up, 42 → 60 questions (27 Dec 03:10): a karyotype of 22 numbered pairs plus X and Y (Paper 4 set: diploid and male, chromosomes in a sperm cell, why gametes must be haploid), a pair of chromosomes with alleles B and b at the position of the fur-colour gene (gene or allele; what a gene codes for), the human life cycle with chromosome numbers (match meiosis, fertilisation, mitosis), meiosis makes pollen in plants, horse egg 32 → skin cell 64, a second family tree set of five parts (why recessive, genotype from a child, Aa × aa = 50%, genetic diagram, heterozygous is not pure-breeding), and a Paper 6 seedling data set (four trays: 3 : 1 from totals, why use all trays, parents' genotypes, control variables). New family simulator (FAMILY: choose the parents' alleles; each child comes from a random sperm with X or Y and a random egg; boys, girls and children with the condition are counted against the expected fraction). Four new diagrams drawn in code, 4 flashcards, 2 worked examples. t155. SQL: migration_v114.sql. Checked against the 0654 2025-2027 syllabus B16 (all statements of B16.1-B16.3 have questions); not checked against the textbook in this run (PDF not available).
45. ✅ C1 top-up, 43 → 60 questions (27 Dec 04:40): a Paper 4 set on a car tyre warming after a drive (pressure at constant volume, explained with particles), a Paper 6 set on cooling wax in a water-bath (read a thermometer scale, plot 11 points, freezing point, why a water-bath, two improvements), a Paper 6 diffusion set with damp red litmus papers along a tube of ammonia (why damp, the front slows down, average speed), heating curve parts A to E with their states, changes of state in the kitchen, energy during boiling (Extended), bromine in a vacuum against air. New simulator GASLAW: a gas in a cylinder with a heater, a piston and a pressure gauge; change the temperature and the volume, or let the piston move freely (pressure 100 kPa, volume follows the temperature); it counts the hits on the piston. Three new diagrams drawn in code (tyres, thermometer scale, wax apparatus) plus the heating curve and litmus tube, 4 flashcards, 2 worked examples. t156. SQL: migration_v115.sql.
46. ✅ P7 top-up, 45 → 60 questions (28 Dec 00:20): a Paper 4 set on a copper rod rolling on two rails under a magnet (why it moves, quick-fire on reversing the battery, the magnet or both, two ways to a larger force, left-hand rule), plotting compasses round a solenoid (current reversed; describe the experiment), sorting which actions induce an e.m.f., a Paper 4 set on the e.m.f. graph of a generator with the coil drawn at four moments (when the e.m.f. is zero, why largest when the coil is flat, turns per second from 20 ms, stronger magnet), how a transformer works, Ip Vp = Is Vs, turns of a phone charger. New simulator RAILSIM: close the switch and the rod is pushed along the rails; reverse the battery, turn the magnet over, change the current; outside the magnet there is no force and friction stops it. Four new diagrams drawn in code, 4 flashcards, 2 worked examples. t161. SQL: migration_v121.sql. Checked against the 0654 2025-2027 syllabus P4.5: relays, loudspeakers, beams of charged particles and the direction of an induced e.m.f. are not in it, so nothing on them was added. Not checked against the textbook in this run (PDF not available).


47. ✅ B9 top-up, 43 → 60 questions (28 Dec 02:40): a Paper 4 set on a bunch of alveoli wrapped in capillaries (label bronchiole, alveolus, capillary; blood in and out compared; how oxygen diffuses; how ventilation and blood flow keep the concentration gradient), which feature is good ventilation, the limewater test with two tubes drawn, a Paper 6 set timing limewater with expired and inspired air (mean of repeats, control variable, why inspired air takes so long), what the brain detects during exercise, the steps from running muscle to faster, deeper breathing (order), the balanced symbol equation, the sprinter's word equation, and a Paper 4 graph set on oxygen uptake before, during and after exercise (resting value, when the debt is repaid, why uptake stays high). New simulator LACTIC: a leg muscle at rest, jogging or sprinting; above the oxygen limit lactic acid dots build up, then after the sprint heart rate and breathing stay high while the blood carries lactic acid to the liver (graph of lactic acid over time). Two new diagrams drawn in code plus the graph, 4 flashcards, 2 worked examples. t162. SQL: migration_v122.sql. Checked against the 0654 2025-2027 syllabus B11.1 and B12.1: every statement has questions. Check for Mo: anaerobic respiration in yeast is not in 0654 B12.1; the yeast data set n5-n7 is not marked Extra (only n2 is).
48. ✅ C11 top-up, 43 → 60 questions (28 Dec 04:40): a Paper 4 set on three addition reactions of ethene drawn as a scheme (why "addition", name ethane, ethanol and the nickel catalyst, formula C₂H₄Br₂, why ethane does not decolourise bromine), a Paper 6 set on cracking in the laboratory with mineral wool and broken porcelain (job of the porcelain, suck-back, C₁₀H₂₂ → C₆H₁₄ + 2C₂H₄, what the bromine test on the gas shows), cracking ethane gives hydrogen, a Paper 6 set on burning ethanol with a U-tube in ice and limewater (test for water, why ice, a control experiment), sorting uses of ethanol (solvent or fuel), the repeat unit of poly(propene) from a drawn propene, the structure of nylon, chain length and boiling point down the column, why alkanes are fuels but not monomers. New simulator ADDSIM: choose ethene, propene or but-1-ene and add bromine, hydrogen or steam; without the catalyst (nickel or an acid) nothing happens; with it the second bond of C=C opens and the atoms join, the product is drawn and named, bromine water loses its colour. Four new diagrams drawn in code, 5 flashcards, 2 worked examples. t163. SQL: migration_v123.sql. Checked against the 0654 2025-2027 syllabus C11.1-C11.7: the five named fractions match the chapter; viscosity and volatility are not named, so they were not used. Not checked against the textbook in this run (PDF not available).


49. ✅ P6 top-up, 46 → 60 questions (28 Dec 23:40): a Paper 4 set on a 2.0 Ω resistor in series with 6.0 Ω and 3.0 Ω in parallel (combined resistance of the pair, total resistance, current, p.d. across the pair, current in one branch, with the junction check), a Paper 4 set on a kitchen circuit with four appliances and a trip switch (kettle current from P = IV, currents add up in the live wire, choosing a trip switch setting between the normal current and the safe current of the cable, explain how it protects when a heater is added), a Paper 6 set on measuring branch currents with one ammeter at P, Q and R (where to put it, 0.84 − 0.36 = 0.48 A, how to show each lamp has the supply p.d. with a voltmeter), and a motor with a variable resistor. New trip switch simulator (TRIPSIM: switch five appliances on and off, choose a 6, 16, 20 or 32 A setting; branch currents and the total are shown; it trips when the total is above the setting, says when the setting is too low for normal use, and shows the cable glowing when a 32 A setting lets more than 20 A flow). New wide simulator layout in papers.css (.vl.vlw). Four new diagrams drawn in code, 3 flashcards, 2 worked examples. t164. SQL: migration_v124.sql. Checked against the 0654 2025-2027 syllabus P4.3 and P4.4 (motors in circuit diagrams, trip switch settings and P4.3.2.7 now have questions); not checked against the textbook in this run.

50. ✅ B10 top-up, 44 → 60 questions (29 Dec 02:35): a Paper 4 set on stepping on a drawing pin with the whole pathway drawn (leg, spinal cord, brain; effector, which neurones are in the CNS and PNS, why the foot is lifted before pain is felt, time for an impulse along a 0.96 m neurone), a drawing-pin simulator PINSIM (cut the sensory neurone, the motor neurone or the way to the brain and watch the impulses: lifted or not, felt or not), a Paper 6 set on reaction time with music (two rulers drawn, anomalous result, mean without it, conclusion, fair test), a Supplement set on glucose and glucagon during a two-hour run (two graphs on one time axis; name the hormone, why glucose falls, how the liver brings it back, negative feedback), the role of the nervous system, a sensory neurone leaving a skin receptor, and vasoconstriction of arterioles. 5 flashcards, 2 worked examples; t165; migration v125.

51. ✅ C4 top-up, 44 → 60 questions (29 Dec 04:35): a Paper 4 set on molten lead(II) bromide in a heated crucible with a lamp in the circuit (why the lamp lights only when it melts, red-brown vapour at the anode, molten lead at the bottom and why a fume cupboard, Pb²⁺ + 2e⁻ → Pb as reduction), a Paper 6 set on copper electrodes in copper(II) sulfate weighed every 5 minutes (plot, anomalous result, 0.12 g after 12 minutes from the line, why wash and dry, what is seen at the copper anode), charge transfer with four numbered arrows (electrons in the wires, ions in the electrolyte), gain or loss of electrons at each electrode, quick-fire cathode half-equations (including Al³⁺ + 3e⁻ → Al), what is seen at the anode for four electrolytes, which product cannot form at a cathode, a fuel cell car against a petrol car data table, and why a lamp does not light. New simulator CUSIM: carbon or copper electrodes in copper(II) sulfate, three currents, pass the current 5 minutes at a time; the cathode gains copper (real masses from the current), a copper anode loses the same mass and gets thinner, carbon gives oxygen bubbles and a paler blue, ions move to the electrodes, and the cathode gain is plotted against time. Three new diagrams drawn in code plus a data table, 4 flashcards, 2 worked examples. t166. SQL: migration_v126.sql. Checked against the 0654 2025-2027 syllabus C4.1 (1-8) and C4.2 (1-2): every statement has questions. Not checked against the textbook in this run.


52. ✅ P9 top-up, 47 → 60 questions (29 Dec 23:40): a Paper 4 set on a planet whose gravity is switched off (four dashed paths drawn: straight on, towards the Sun, away, round the orbit; then the orbital speed at 600 million km from the new simulator), a Paper 6 graph set on orbital speed against distance for six planets (read 11.5 km/s at 1000 million km from the curve, describe the curve, Mars' period 691 days from v = 2πr ÷ T, why a curve of best fit), sorting planets, moons and minor planets (Pluto, Ceres, asteroids), what keeps the Moon in orbit, one light-year in metres, more than 99% of the mass in the Sun, when a protostar becomes stable, how iron and gold from an earlier supernova became part of the Earth, and the history of the Universe in order. New simulator ORBSIM: move a planet from 50 to 1600 million km with a slider; it orbits with arrows for the pull of the Sun and its velocity, the table gives orbital speed, time for one orbit and the pull compared with the Earth, the point moves along a graph of speed against distance; "Switch gravity off" makes the planet fly on in a straight line. Two new diagrams drawn in code, 5 flashcards, 2 worked examples. t167. SQL: migration_v127.sql. Checked against the 0654 2025-2027 syllabus P6.1 and P6.2.1-P6.2.3: every statement has questions (0654 has no day and night, seasons or phases of the Moon, unlike 0625, so none were added). Not checked against the textbook in this run.

53. ✅ B13 top-up, 44 → 60 questions (30 Dec 02:35): a Paper 6 set on the lengths of 40 leaves from one hedge (a leaf on a ruler that starts at 1.0 cm, modal class from a histogram, why leaf length is continuous, why 40 leaves picked at random, same genes in shade and sun means the environment, Supplement), a Paper 4 set on resistant bacteria in a hospital 2000-2020 (graph with new rules for antibiotics in 2012: describe, explain the rise by natural selection (Supplement, 4 marks), 32 % of 450 samples = 144, why it fell), a Paper 4 set on breeding wheat with short stems (plants drawn to scale with a 1 m bar and a results table: describe selective breeding, 50 % increase in yield, why it takes many generations, selective breeding against natural selection (Supplement)), which chart for tongue rolling, and why only genetic variation is selected. New simulator BREEDSIM: a field of 24 wheat plants; breed from the 4 shortest, the 4 tallest or 4 at random for up to ten generations; the chosen parents turn red, a histogram shows this generation and a graph shows the mean height of every generation (selection moves the mean, random parents only let it wander). Four new diagrams drawn in code, 4 flashcards, 2 worked examples. t168. SQL: migration_v128.sql. Checked against the 0654 2025-2027 syllabus B14 (drugs) and B17 (variation and selection): every statement has questions. Not checked against the textbook in this run.
54. ✅ C9 top-up, 46 → 60 questions (30 Dec 04:35): a Paper 4 set on calcium, magnesium and copper in cold water with the gas collected in an upturned tube (products of calcium and water, universal indicator in the solution, Ca + 2H₂O → Ca(OH)₂ + H₂ (Supplement), which metals react with steam), a Paper 6 set on a spotting tile with four unknown metals in each other's sulfates (order from the coatings, why sandpaper and the same concentration, why a metal is not tested in its own sulfate, plan a fair comparison with a thermometer), a set on zinc blocks on the steel hull of a ship (sacrificial protection with electrons (Supplement), magnesium as another sacrificial metal), which element in a data table is a metal (graphite-like trap), how paint protects a bridge and why rust starts at a scratch, and CaO + SiO₂ → CaSiO₃ for slag (Supplement). New simulator RUSTSIM: choose a bare, painted, greased, plastic-coated or galvanised nail, air and water, boiled water under oil or dry air, scratch the coating and leave it week by week; rust spreads over bare iron, only at the scratch of a barrier coating, and never on scratched galvanised iron (zinc corrodes instead), with the reason each time. Three new diagrams drawn in code plus a data table, 4 flashcards, 2 worked examples. t169. SQL: migration_v129.sql. Checked against the 0654 2025-2027 syllabus C9.1-C9.6: every statement has questions. Not checked against the textbook in this run.

55. ✅ P5 top-up, 52 → 60 questions (30 Dec 23:40): a Paper 6 set on finding the resistance of a coil with an analogue ammeter that has two scales (0–1 A and 0–5 A, terminals drawn) and a digital voltmeter with three ranges (record 0.64 A from the right scale, why the smaller range is more precise, R = 4.80 ÷ 0.64 = 7.5 Ω, which digital range gives the most precise reading and what OL means, one advantage of a digital meter), a set on a 9.0 V battery with a lamp and a resistor (Supplement: work done by the battery = e.m.f. × charge = 27 J; Core: p.d. across the resistor 3.0 V; Supplement: 18 J transferred in the lamp, with the 9 J in the resistor). New simulator METERSIM: change the supply, switch the ammeter between its 1 A and 5 A terminals and the voltmeter between 2 V, 20 V and 200 V; the needle hits the end stop when the current is too large, the display shows OL on overload, and readings can be recorded in a table that works out the resistance. Two new diagrams drawn in code, 4 flashcards, 2 worked examples. t172. SQL: migration_v130.sql. Checked against the 0654 2025-2027 syllabus P4.1 and P4.2: every statement now has questions (the analogue and digital meters with different ranges and e.m.f./p.d. as work per unit charge were the thin points). Not checked against the textbook in this run.

56. ✅ B11 top-up, 45 → 60 questions (31 Dec 02:40): a Paper 6 set on cress seeds kept at eight temperatures from 5 to 40 °C (dishes drawn, results table and line graph: 17 of 20 = 85 %, describe the peak at 25 °C, two control variables, why 20 seeds, why so few germinate when cold (slow enzymes) and when hot (denatured)), a Paper 4 set on a 32-day cycle with the ovary and the lining drawn day by day (egg released on day 32 − 14 = 18, what happens to the lining without fertilisation, why it thickens), a set on wind and insect pollen (why grass makes so much pollen, 300 of 2 000 000 grains = 0.015 %, how each stigma is adapted), cross-pollination (Extra), chromosomes in a dog zygote (Supplement), why HIV can lead to AIDS, how a condom reduces the spread of HIV. New simulator POLLSIM: switch between a wind-pollinated grass and an insect-pollinated flower and release pollen; 400 light grains drift on the wind and only a few are caught by the feathery stigma (counted, the rest wasted), while a bee carries 30 sticky grains straight to the next flower and leaves 18 on the stigma. Three new diagrams drawn in code, 4 flashcards, 2 worked examples. t173. SQL: migration_v131.sql. Checked against the 0654 2025-2027 syllabus B15.1-B15.5: every statement has questions (the germination investigation, the changes in the ovary during the cycle and HIV leading to AIDS were the thin points). Not checked against the textbook in this run.

57. ✅ C12 top-up, 46 → 60 questions (31 Dec 04:35): a Paper 4 titration set with the apparatus drawn (volumetric pipette for 25.0 cm³, two burette close-ups read 0.50 and 22.80 cm³ = 22.30 cm³, methyl orange end-point orange, why one drop at a time and swirling, mean of concordant titres 22.33 cm³ from a results table), a Paper 6 chromatography set on the food colourings of a sweet with a ruler on the chromatogram (which colourings are in X, Rf 4.9 ÷ 7.0 = 0.70 (Supplement), what an unmatched spot shows, why mark the solvent front at once), the hydrogen test with magnesium and acid drawn, why the litmus paper for ammonia must be damp (tube drawn), why a lighted splint is no test for carbon dioxide, zinc hydroxide dissolving when too much sodium hydroxide is added at once, water that boils at 101.5 °C is impure. New simulator CHROMSIM: put the paper in the solvent and watch the spots rise, take it out at any time and read the solvent front and the spots on a ruler (Rf shown); two mistakes to try: a start line in ink (the ink separates too) and solvent above the start line (the colourings dissolve into the tank). 4 flashcards, 2 worked examples; t174; migration v132.
58. ✅ B3 top-up, 45 → 60 questions (1 Jan 00:30): a Paper 4 set on three glucose polymers drawn as hexagon chains (P many short branches in liver cells, Q fewer branches in potato cells, R straight chains side by side in cell walls: name the unit, name glycogen, starch and cellulose, which one turns iodine blue-black), a Paper 6 set on three unknown solutions and a distilled-water control with iodine, Benedict's and biuret (tubes drawn in their colours: protein only, reducing sugar and protein, why test water, why a water-bath and not a flame, how to compare two amounts of reducing sugar fairly), the ethanol emulsion test (cloudy and clear tubes), glycerol and three fatty acids, a protein as a chain of amino acids, nitrogen in proteins, iodine is not a test for glucose, starch digested by saliva, starch and cellulose compared. New molecule builder (MOLBUILD: join glucose, amino acids or glycerol and fatty acids one at a time into starch, glycogen, cellulose, a protein or a fat, break them down again, and see all four food test results change). 4 flashcards, B3's first 2 worked examples. t175. SQL: migration_v133.sql. Checked against the 0654 2025-2027 syllabus B4.1 (three statements, all Core); not checked against the textbook in this run. Note: the question counts in CURRICULUM.md were out of date (P3 already had 60, P4 62); they were counted again on 1 Jan.
WIP: C8 top-up 2027-01-01 02:40

## Waiting to run live (SQL)
- migration_v133.sql: question_bank rows for the 15 new B3 questions (n1-n15). Until it runs, these answers are saved but not mark-capped.
- migration_v132.sql: question_bank rows for the 14 new C12 questions (w1-w14). Until it runs, these answers are saved but not mark-capped.
- migration_v131.sql: question_bank rows for the 15 new B11 questions (n1-n15). Until it runs, these answers are saved but not mark-capped.
- migration_v130.sql: question_bank rows for the 8 new P5 questions (w1-w8). Until it runs, these answers are saved but not mark-capped.
- migration_v129.sql: question_bank rows for the 14 new C9 questions (w1-w14). Until it runs, these answers are saved but not mark-capped.
- migration_v128.sql: question_bank rows for the 16 new B13 questions (w1-w16). Until it runs, these answers are saved but not mark-capped.
- migration_v127.sql: question_bank rows for the 13 new P9 questions (z1-z13). Until it runs, these answers are saved but not mark-capped.
- migration_v126.sql: question_bank rows for the 16 new C4 questions (w1-w16). Until it runs, these answers are saved but not mark-capped.
- migration_v125.sql: question_bank rows for the 16 new B10 questions (w1-w16). Until it runs, these answers are saved but not mark-capped.
- migration_v124.sql: question_bank rows for the 14 new P6 questions (w1-w14). Until it runs, these answers are saved but not mark-capped.
- migration_v123.sql: question_bank rows for the 17 new C11 questions (k1-k17). Until it runs, these answers are saved but not mark-capped.
- migration_v122.sql: question_bank rows for the 17 new B9 questions (v1-v18). Until it runs, these answers are saved but not mark-capped.
- migration_v121.sql: question_bank rows for the 15 new P7 questions (e1-e15). Until it runs, these answers are saved but not mark-capped.
- migration_v115.sql: question_bank rows for the 17 new C1 questions (v1-v19). Until it runs, these answers are saved but not mark-capped.
- migration_v114.sql: question_bank rows for the 18 new B12 questions (g1-g18). Until it runs, these answers are saved but not mark-capped.
- migration_v113.sql: question_bank rows for the 15 new P8 questions (n1-n15). Until it runs, these answers are saved but not mark-capped.
- migration_v112.sql: question_bank rows for the 16 new C10 questions (k1-k16). Until it runs, these answers are saved but not mark-capped.
- migration_v101.sql: question_bank rows for the 15 new questions (B14 t1-t13, B4 f11, B6 d15). Tested on a local copy of the database. Until it runs, these answers are saved but not mark-capped.
(earlier: v42-v45 and v50-v79 were run live on 22 Dec, v80 too)

## When Mo uploads mock questions
Use them only as a model for level, style, mark allocation and topic spread; write new original questions. Never publish Cambridge or publisher questions on the public site.


22 Dec (evening): labsteps.js = a playable picture for each of the 369 method steps (67 practicals), equipment pictures, same for students and teachers; tests/t119.py. When a method step is added or reordered in practicals.js, change the scene list in labsteps.js too (t119 checks the count). Public pages now say 67 practicals, 15 hands-on labs, Papers 2/4/6, install on phone.
Note: tools/pages.py is behind the live public pages (school guide links, privacy and about edits were made by hand). Edit the .html files directly; do not run it without comparing.

22 Dec (late): 4 more hands-on labs (19): c7-cuso4 and c2-salt (new 'prep' type in bench.js: one decision per step, poor choices change the product), p7-emag, c2-chrom; t117 covers them. Step pictures checked against the full method text.

23 Dec (Mo's feedback: "bubbles with no labels", pour outside the bottle, "highly visual, highly labelled, realistic"):
- ✅ Electrolysis simulator rebuilt in chapters/c4.js (ions, electrons, close-ups, half-equations, 5 electrolytes).
- ✅ labsteps.js: realistic apparatus (gradients), labels with lines (NOTE table: '>text@x,y' = shown at the end, '<' = at the start), "What is happening" for all 369 steps; pour(x,..) = x is where the stream lands.
- ✅ simlabs.js: labels with lines on 49 chapter and practical simulators, with a Labels button. Checked that no label gives away an answer.
- ✅ Practicals page arranged by chapter with progress.
- ⏳ Next: (1) the scenes in bench.js (26 virtual labs) to the same realistic, labelled style; (2) redraw the plainest simulators: C7 SALTS, C8 ALK/HALO, C9 DISPL, C11 BROM, C12 IONS/GASES, B5 PW, C10 WTR; (3) practicals for chapters that have none: B1 (microscope, onion cells), C3, C5 (temperature change), C6 (rate: marble and acid, thiosulfate, catalyst), P2 (power on stairs, efficiency).

23 Dec 02:00: ✅ bench.js scenes realistic + labelled (kit: LABSTEPS.draw); ✅ glass/bench/stand on the plain simulators (GL table in simlabs.js); ✅ simulator controls spaced (papers.css, .simw); ✅ prediction questions show the correct answer in green and say it in words, answers in a mixed fixed order; ✅ house points table says 'Week from' and not 'w/c'. ⏳ Next: practicals for B1 (onion cells under the microscope), C5 (temperature change), C6 (marble and acid; thiosulfate), P2 (power on the stairs), C3 (moles: mass of magnesium oxide). Every new one needs labsteps scenes + NOTE labels (t119).

23 Dec 03:00: ✅ six practicals for B1, C3, C5, C6 (2), P2 (73 in all) and 4 more virtual labs (30). ✅ smart.js: interactive periodic table (#pt), Calculation gym (#eq, 35 calculations, endless new numbers), Balancing lab (#bal, 31 equations), search box for everything (Ctrl+K, 🔍 in the top bar); t120. New JS files go in index.html (lessons template) and tools/build_demo.py.



23 Dec 03:50: ✅ classroom.js + migration v82 (live): 🚀 Lesson starter (5 questions on the board from the plan log, earlier topics and weak spots), 👥 groups inside Pick, 🙋 catch-up for absent students (teacher, student #cu-ID, parent), three questions for parents each week; t123 + DB test. Next ideas (focused, one problem each): marking queue that groups the same wrong written answer so the teacher answers once for many students; 'ready for the test?' check per class before an assessment; printable differentiated worksheet from weak spots.


23 Dec 04:35: ✅ quality round: teacher page simpler (curriculum and shortcuts in one slim strip, Today, class; getting started shows only what is left; archived/compare moved under the class; weekly house points folded), phone class tabs ~1150 px higher; full page tests pass (t117 all labs not finished in this run); login page speed unchanged (2.1 s slow phone); public pages and school guide updated in EN/PT/ES. Next: run t117 for all labs; the same simplification for the student home and parent page; first-time experience for a new student on a phone.

23 Dec 05:00: ✅ calmer student home (t125): house points fold into one line on phones (count shown, tap to open), Today shows the 3 (phone) or 4 (computer) most important cards with 'Show # more' (cards added later count too; teacher comments and live polls go to the top), tiles in two compact columns on phones; phone page 2,758 px → about 1,560 px. t124 now opens 'Show more' before checking the list. Next: the same for the parent page; first-time experience for a new student on a phone; run t117 for all labs.

23 Dec 05:50: ✅ parent page: homework handed in / late first (game rank removed), homework table under the summary, points number readable; parent home shows homework to do/late and questions this week per child, link form folded; phone: chapter page reaches the question ~200 px sooner, log-in form before the four tiles; t117 passes for all 34 labs. Checked the first visit of a new student (sign-up, join, practise).
23 Dec 06:45: ✅ Marking assistant tested with 165 realistic answers (node tests/marks.js): simple-word synonyms, opposites (high/low, series/parallel, reversed comparisons), no marks for repeating the question. 41 new structured questions with data (C5 cold, warm; C6 cat, loss, cuo; P2 mot, wind, ball), question_bank v84. Phone: 17 data tables no longer cut off, decorative card hidden, all command words now have a meaning. t126 added.
23 Dec 08:20: ✅ 9 more structured questions with data (43 parts: c3 zn, fert; b2 rais; b3 barl; b4 juice; b8 meas; c2 abcd; c8 nob; p9 red), question_bank v85. Exams on a phone: clock, Periodic Table, calculator and Finish stay at the top while scrolling. Big Bang questions tagged Extended.
23 Dec 09:30: ✅ 9 structured sets with data for B6, B7, B15 (44 parts), question_bank v86; 228 example answers in tests/marks.js. Phone: student and class lists half as long, number tiles two in a row on the school and owner pages, space above headings. Full page tests t14-t125 passed. Every chapter now has at least 4 structured sets.
23 Dec 11:00: ✅ New teacher on a phone: one getting-started list (was two), no dead Go buttons before the first class, class code in view after creating a class; homework form opens in view, subjects and extra options folded on phones, title from the chosen chapter, Set homework builds the questions itself. t127 added.
23 Dec 12:45: ✅ School page order: requests, reports, overview, plans, teachers, points (folded on phones), settings. New schools get an invitation message for teachers to copy (EN/PT/ES) and the school guide first. Parent: link button on the empty message page, only teacher already chosen. t128 added.
23 Dec 13:20: ✅ Question audit (tests/options.js): every number answer agrees with its worked explanation; 154 multiple-choice questions rewritten so the right answer no longer stands out by its length (longest in 31%, was clearly too high).
23 Dec 13:45: ✅ New lesson starter (lesson.js): questions slide and answers slide, 5/7/10 minutes with clock, last topics chosen automatically or any subtopics, mixed question types, change one question, PowerPoint, print, send to students. t129.
23 Dec 14:40: ✅ Slides for all 36 chapters (#slides-b5): built from the site's ideas, key words, pictures, simulators, practicals, worked examples and questions; choose parts, leave slides out, full screen, PowerPoint. t130 (all chapters with argument all).

23 Dec 20:45: ✅ 180 narrated lessons (vid.js, lessons/, audio/), one for each topic · ✅ My 10 minutes (ten.js) · ✅ lessons and 3D models inside the slide show and the PowerPoint, 'Give to a class' (a material with a date, ticked by itself when the student finishes the lesson) · ✅ every question picture checked against its question · ✅ the correct answer shows after every wrong answer, all question types (Engine.right). Tests t132 to t138.

23 Dec 21:30: ✅ all 180 lessons live · ✅ Portuguese and Spanish subtitles for every scene (1,065 each) · ✅ embed.html: public lessons and 3D models without a login, in the 36 guides and on the front page · ✅ 286 bank pictures and 76 Paper 6 pictures looked at one by one next to their answers. Tests t139 to t141.

23 Dec 21:40: ✅ Science words (#words, words.js, tools/gloss.py): 488 key words in English, Portuguese and Spanish with listen, test, print; on flashcards, in the public guides and as an optional slide. t142.

23 Dec 22:10: ✅ all 441 practical step pictures looked at one by one (nine fixed: 0% line on the osmosis graph, voltmeter across the wire, plates upside down, iron column in the displacement table, cloudy limewater, labels), all worked examples and 610 flashcards read for errors (none found).
✅ 23 Dec 22:40: 71 practical simulators looked at before and after pressing the buttons; three that borrowed another experiment now open with their own picture; label lines no longer cross any text (check: lead.py).

23 Dec 22:30: ✅ pre-launch audit: migration v100 LIVE (teachers can upload class files again; each teacher reaches only their own classes' files; only the owner changes shared question pictures; helper functions closed to visitors), adverts removed, legal pages corrected (EN/PT/ES), image prompts hidden from other teachers, demo footer links fixed, browser tests split into parts so that they finish.
✅ 23 Dec 23:59: eight films (cell, leaf, gut, blood, one breath, grain of salt, inside a wire, edge of the Universe) with original music and two volume sliders; lessons wait for the picture and light up the part that is named; opens offline for every account; science words tested by meaning in English. Next films: osmosis and root (b2, b7), heart valves/reflex (b10), DNA and inheritance (b12), states of matter (c1), electrolysis (c4), rates (c6), polymers (c11), waves and light (p4), motor and generator (p7), radioactivity (p8), thermal (p3).
