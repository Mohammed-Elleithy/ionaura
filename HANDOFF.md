# Ionaura: handoff for each working session

Read this first, then `CURRICULUM.md` (every 0654 chapter and subtopic, with status) and `ROADMAP.md`. Owner: Mohammed Elleithy ("Mr. Mo"), IGCSE Co-ordinated Sciences 0654 teacher, Vale Verde International School (VVIS, Lagos, Portugal; email domain vvis.org). Live site: https://ionaura.app (GitHub Pages, repo Mohammed-Elleithy/ionaura). Backend: Supabase project lahcoepvizlawgoijzfn.

## Goal right now
Launch-ready for the three IGCSE sciences (0654 Biology, Chemistry, Physics): every syllabus topic has content (40–60 original Cambridge-style questions, flashcards, worked examples), and the platform is the most impressive option for students, teachers, parents and schools. Work efficiently: one solid, tested, pushed piece of work per session.

## Rules that never change
- Questions are original and Cambridge-style. Never copy past papers or textbook text. Off-syllabus content is marked `xt:1` and its text starts "Extra (not examinable)". Supplement (Extended) content is marked `x:1`.
- Use the official 0654 2025–2027 syllabus (cambridgeinternational.org, 664572-2025-2027-syllabus.pdf) to decide Core / Supplement / Extra.
- Portuguese is formal ("o seu"; never "tu" or "você"). Every new interface string needs pt + es entries (i18n_dict4.js, before `"Language":["Idioma","Idioma"],`; "#" stands for any number; a chapter code such as B1 must be in its own element because its digit breaks matching).
- Never put the service_role key, passwords or API keys anywhere. Only the anon key is in config.js. Never type passwords.
- Students never see teacher tools; leaderboards show first name + initial, class only; no student-to-student chat; parents are read-only; AI and paid features stay off; no ads in the app; the test student (moellaithy96@hotmail.com) stays hidden.
- No new pricing claims on the public site without Mo's approval.

## How to work
- Repo layout: `app.js` (single IIFE SPA), `backend.js` (Supabase + demo engine in localStorage 'triad-demo-db'), `engine.js` (question engine), `chapters/*.js` (content), `study.js` (FLASH flashcards and WORKED examples per chapter), `index.html` (all CSS), `tools/` (build scripts), `tests/` (Playwright tests t*.py, DB tests).
- Demo copy for browser tests: `rm -rf /tmp/demo && cp -r . /tmp/demo && rm -rf /tmp/demo/.git && sed -i 's#supabaseUrl: "[^"]*"#supabaseUrl: "YOUR-URL"#' /tmp/demo/config.js`. Tests: `bash tests/run.sh` (slow, about 70 min; run in the background) or a single test from /tmp: `python3 /path/tests/tNN.py`. `tests/t8.py <chapter>` answers every question in a chapter and fails if none are answered.
- Database tests: see the top of `tests/db/build.sh` (local Postgres in /tmp/pg). Run them for any SQL change.
- Publish: `python3 tools/bump.py && git add -A && git -c user.name="Mohammed Elleithy" -c user.email="moellaithy96@gmail.com" commit -qm "..." && git -c push.negotiate=true push -q origin main`.
- Live SQL can only be run from Mo's Supabase dashboard (an interactive session with his built-in browser). If a scheduled session writes a migration (`migration_vNN.sql`), list it under "Waiting to run live" in ROADMAP.md; the site must keep working before it runs.

## Adding a chapter (checklist)
1. `chapters/<id>.js` in the same format as c3.js/c5.js/c6.js (sections named with syllabus numbers, `x:1` for Supplement, `xt:1` for Extra, `art` SVGs drawn in code, every question has p, h (or none for quick/match/sort), ex, tip, pr).
2. Script tag in index.html in subject order (bump.py stamps the version).
3. Add the id to `tools/bank.js`, to the t8 loop in `tests/run.sh`, flashcards + worked examples in `study.js`.
4. `node tools/guides.js .` (public guide page + sitemap).
5. Question bank rows for the server: `node tools/bank.js | grep "^('<id>'"` → `migration_vNN.sql` (delete + insert for that chapter). Until it runs live, answers are stored but not mark-capped.
6. Validate with node (mcq answer index exists, sort/quick indexes valid, self scheme length ≥ max), run `t8.py <id>`, look at screenshots of the diagrams, then publish.

## Waiting on Mo
B7 was "on hold" (never confirmed since); topic order for Year 11; staging Supabase project; DB password as a GitHub secret (backup test); hello@ionaura.app; real-device testing; legal review of Terms; Google/Microsoft sign-in registrations; VVIS pilot. Mo offered to upload the IGCSE textbook (use only to match coverage and depth).
