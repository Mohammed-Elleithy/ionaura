# Ionaura: handoff for each working session

Read this first, then `CURRICULUM.md` (every 0654 chapter and subtopic, with status) and `ROADMAP.md`. Owner: Mr. Mo, a Cambridge IGCSE science teacher. Live site: https://ionaura.app (GitHub Pages, repo Mohammed-Elleithy/ionaura). Backend: Supabase project lahcoepvizlawgoijzfn.

## Goal right now
Launch-ready for the three IGCSE sciences (0654 Biology, Chemistry, Physics): every syllabus topic has content (40–60 original Cambridge-style questions, flashcards, worked examples), and the platform is the most impressive option for students, teachers, parents and schools. Work efficiently: one solid, tested, pushed piece of work per session.

## Rules that never change
- Two chats work on this site. Before editing: `git pull --rebase`. Never save an older copy of `index.html` over the new one: change only your own lines. After publishing, `python3 tests/t146.py`, `t144.py` and `t147.py` must pass. New shared scripts go in the MUST list in `tools/bump.py`; new styles go in a .css file, not in index.html.
- This repository is PUBLIC. Never write here: names of real schools or people, email addresses, prices, business plans or anything about students. Keep those in the private chat with the owner.
- No adverts and no Google advert script anywhere on the site (removed 23 Dec 2026).
- Database rules on storage.objects: always write `objects.name`, never just `name`, inside a sub-query (see migration_v100.sql).
- Questions are original and Cambridge-style. Never copy past papers or textbook text. Off-syllabus content is marked `xt:1` and its text starts "Extra (not examinable)". Supplement (Extended) content is marked `x:1`.
- Use the official 0654 2025–2027 syllabus (cambridgeinternational.org, 664572-2025-2027-syllabus.pdf) to decide Core / Supplement / Extra.
- Portuguese is formal ("o seu"; never "tu" or "você"). Every new interface string needs pt + es entries (i18n_dict4.js, before `"Language":["Idioma","Idioma"],`; "#" stands for any number; a chapter code such as B1 must be in its own element because its digit breaks matching).
- Never put the service_role key, passwords or API keys anywhere. Only the anon key is in config.js. Never type passwords.
- Students never see teacher tools; leaderboards show first name + initial, class only; no student-to-student chat; parents are read-only; AI and paid features stay off; no ads in the app; the test student stays hidden.
- No new pricing claims on the public site without Mo's approval.

## How to work
- Repo layout: `app.js` (single IIFE SPA), `backend.js` (Supabase + demo engine in localStorage 'triad-demo-db'), `engine.js` (question engine), `chapters/*.js` (content), `study.js` (FLASH flashcards and WORKED examples per chapter), `index.html` (all CSS), `tools/` (build scripts), `tests/` (Playwright tests t*.py, DB tests).
- Demo copy for browser tests: `rm -rf /tmp/demo && cp -r . /tmp/demo && rm -rf /tmp/demo/.git && sed -i 's#supabaseUrl: "[^"]*"#supabaseUrl: "YOUR-URL"#' /tmp/demo/config.js && python3 tools/expand.py /tmp/demo/index.html`. Tests: `bash tests/run.sh` (slow, about 70 min; run in the background) or a single test from /tmp: `python3 /path/tests/tNN.py`. `tests/t8.py <chapter>` answers every question in a chapter and fails if none are answered.
- Database tests: see the top of `tests/db/build.sh` (local Postgres in /tmp/pg). Run them for any SQL change.
- Publish: `python3 tools/bump.py && git add -A && git commit -qm "..." && git -c push.negotiate=true push -q origin main`.
- Live SQL can only be run from Mo's Supabase dashboard (an interactive session with his built-in browser). If a scheduled session writes a migration (`migration_vNN.sql`), list it under "Waiting to run live" in ROADMAP.md; the site must keep working before it runs.

## Adding a chapter (checklist)
1. `chapters/<id>.js` in the same format as c3.js/c5.js/c6.js (sections named with syllabus numbers, `x:1` for Supplement, `xt:1` for Extra, `art` SVGs drawn in code, every question has p, h (or none for quick/match/sort), ex, tip, pr).
2. Script tag in index.html in subject order (bump.py stamps the version).
3. Add the id to `tools/bank.js`, to the t8 loop in `tests/run.sh`, flashcards + worked examples in `study.js`.
4. `node tools/guides.js .` (public guide page + sitemap).
5. Question bank rows for the server: `node tools/bank.js | grep "^('<id>'"` → `migration_vNN.sql` (delete + insert for that chapter). Until it runs live, answers are stored but not mark-capped.
6. Validate with node (mcq answer index exists, sort/quick indexes valid, self scheme length ≥ max), run `t8.py <id>`, look at screenshots of the diagrams, then publish.

## Papers, exam mode and the "I don't understand" helper (22 Dec)
- `papers.js` (+ `papers.css`, kept separate so the dark-theme tool never recolours the white exam paper): #papers hub, #pp-2/4/6 practice with help, #pe-2/4/6 cover page, #sit real exam (45 min/40, 2 h/120, 1 h 30/60), marking and results. Papers are assembled from the chapters, so a new chapter joins them automatically.
- `polls.js`: live polls (#poll-<class id> for the teacher, #poll for students; server functions in v77, t109). Class exam papers are at the end of `papers.js` (v76, t108).
- `paper6.js`: instruments drawn in code (P6.I), skill generators (P6.SK), 10-mark practical sets (P6.SETS, every set must total exactly 10), generated Paper 2 questions (P6.G2), virtual labs (P6.VL), practical thumbnails (P6.TH).
- `help.js`: simple explanations. **Every chapter section needs an entry `'<chapter>/<section key>'` in HELPME.S** (3-5 very short steps a child would understand, first step starts with an emoji and an everyday comparison), and new hard words go in HELPME.W. tests/t96.py fails if a section has none.
- `chapters/zz_mix.js` mixes multiple-choice options at load time: write the right answer first (`a:0`), never refer to options by letter, and never write "all of the above". Saved answers keep the source letter: use `qLetter(q,i)` / `qPos(q,letter)`.
- For each new chapter: at least 14 multiple-choice questions, stem questions with parts (grp/part/stem) for Paper 4, at least one P6.SETS practical set and, where possible, a practical in practicals.js with a virtual lab and a thumbnail; add calculation generators to P6.G2 for physics and chemistry.

## Waiting on Mo
B7 was "on hold" (never confirmed since); topic order for Year 11; staging Supabase project; DB password as a GitHub secret (backup test); hello@ionaura.app; real-device testing; legal review of Terms; Google/Microsoft sign-in registrations; first school pilot. Mo offered to upload the IGCSE textbook (use only to match coverage and depth).

## Registering a new chapter
`python3 tools/register.py <id> <previous chapter id> <migration number>` adds the script tag, bank.js, run.sh, guide page and question_bank migration. Then add flashcards, worked examples, help.js, practicals.js, paper6.js entries and a test (t100 is a good model).
Start a new chapter file with the shared drawing helpers in `tools/chapter_head.js` (paste them at the top of the block; see p6, b11, c11).

## Owner's rules for content (set by Mr. Mo, 23 Dec 2026). Follow these every time
**Sources, in this order**
1. Read the whole chapter of the Cambridge coursebook (Combined and Co-ordinated Sciences, 2nd ed. 2023) page by page FIRST. It is the main reference. The PDF is private: never commit it, its pictures, its text or its questions to this public repo.
2. Then map everything to the newest official 0654 syllabuses: 2025-2027 (Year 11 now) and 2028-2029 (Year 10 now, exams in 2028).
3. Anything in the book that is not in the syllabus is kept but marked "Extra", on the website and in PowerPoints. Supplement content is never Extra.
4. Before saying a chapter is finished, check it against the book page by page. Nothing may be missed. Say honestly what was not checked.

**PowerPoints for Mr. Mo** (private files, sent to him, never in this repo)
- His slide style: see the skill textbook-to-teaching-slides. Text on the left fills its space (largest size that fits).
- Right side: an original 3D picture made in Blender (tools/render3d) instead of an empty "VISUAL SPACE" box. It must be scientifically exact: products look different from substrates, a polymer is a long chain.
- Every textbook figure, table and photo goes on the next slide, with the same title.
- Titles always fit on ONE line: 40 pt, or 36 pt and smaller if long, with a fixed size. PowerPoint does not shrink a title by itself (LibreOffice previews do), so measure it. The title must never touch or go behind the picture.
- All textbook questions, practicals, activities, projects and practice questions, each with ✓ mark-scheme answers.
- Interactive and never boring: animation, answers that appear on click, clickable quiz slides, a clickable menu. In the slideshow, everything hidden must also appear with the arrow key (he presents with the arrow), not only with a mouse click.

- Keep one topic together: 3D picture slide, then the explanation or graph slide, then the textbook figure straight after. Do not copy the book's order when it splits a topic.
- Send ONE final file. Before sending: run the audit (titles, animations, off-slide boxes, next-slide figures, every question answered), look at every slide, check against the list of his corrections. Never send versions one after another.

**Website**
- Same coverage as the book and syllabus, but with original wording, questions and pictures only.
- TODO: page-by-page check of all 36 chapters against the book (only headings were checked before 23 Dec 2026). Record the result per chapter in CURRICULUM.md.

- 23 Dec, confirmed by Mo in real PowerPoint: the arrow key shows the answers on slides 20 and 25 of the final Enzymes deck. Use the same animation method in every new deck.

**3D lab (23 Dec 2026)**
- Files: m3d.js (viewer, list, quizzes, pages), m3d_b.js / m3d_c.js / m3d_p.js (models), m3d.css, vendor/three.js (three 0.188, MIT, own bundle: only the exported names exist), img/3d/<id>.webp (thumbnails). Loaded only when a model opens. New files must also be listed in tools/build_demo.py.
- Mo's rule from the osmosis practical: a picture must show the reason for the correct answer (water arrows, size at the start, mass on a balance) and must use the same substance, numbers and apparatus as the question. labfix.js holds the pictures made for that.

**Narrated lessons (23 Dec 2026)**
- Player vid.js; scripts are kept outside the repo (/home/claude/work/vid/b.txt, c.txt, p.txt); tools/lessons.py builds lessons/<ch>.js and lessons/index.js (`--only` = lessons that already have sound). Sound: audio/<ch>-<sec>.mp3, made with the Kokoro voice model (Apache 2.0, voice bf_emma, computer-made voice).
- A lesson never asks before it teaches: the two questions are at the end. Off-syllabus scenes are marked Extra.
- `Engine.right(q, wrongParts)` gives the correct answer of any question as HTML. Use it everywhere.
- lesson.js M3S says which 3D model belongs to which topic.
- Lesson scripts and subtitles are also kept in tools/lesson_scripts/.
- Subtitles: lessons/pt/ and lessons/es/ (built by tools/lessons.py from work/vid/sub/*.txt, one line for each scene, same order as the scenes; sub/chk.py checks the counts and numbers). Written by Claude; a native teacher should read a few.
- Public players: embed.html (built by tools/embed.py in every bump) plays `#vid-b7~heart` or `#m3d-heart` without a login; used in guides/, on the front page and by 'Copy a public link'. No accounts; only the player settings are stored, in the browser.

**Films (23 Dec 2026, asked for by Mo: "like National Geographic", slow, zoom inside, few words)**
- film.js (player, list, extra drawing tools: glow, dust, beam, atom, mol), film.css, film_b.js / film_c.js / film_p.js (places and shots), films/times.js + audio/film-<id>.mp3 made by `python3 tools/films.py [id]` (voice bf_emma, speed .84, pause .85 s after every sentence). Pages #films, #film-<id>; embed.html#film-<id>; thumbnails img/film/<id>.webp.
- A film = worlds (3D places at different scales) + shots {w, c camera points, say 'sentence | sentence', sc width of the view, lab few labels, hold quiet seconds}. When the world changes the player crossfades and dives. Look at every shot with work/check/film.py before publishing.
- Rules: one idea at a time, at most three labels, never a screen full of text, start with something the student knows, end by coming back out.
- Lessons (vid.js) now start at 0.9 speed and wait 1.7 s after every scene.
- Rule: the website tests science, never languages. Science words are tested by meaning, in English; Portuguese and Spanish names are only a small optional help.
- ONE FILM FOR EACH CHAPTER (owner's rules, 24 Dec 2026). The film tells the whole chapter and stands at the top of the chapter page (IonFilm.banner). RULES: (1) every spoken sentence has its own picture; nothing is only said; (2) always show the way from large to small and back (whole body, organ, tissue, cell, molecule), so that the student knows where he is; `at:'Body > Liver > Liver cell'` writes it in the corner; (3) highly realistic 3D; (4) every section of the chapter. MODELS OF THE NEW STYLE: nerves (film_n1), gut (film_n2), lungs and blood (film_n3). STILL IN THE OLD STYLE, to do in this order: cell, immune, genes, root, leaf, enzyme, food, then water, salt, ions, metals, carbon (film_c3, not published yet: turn the cut of the blast furnace to the front), wire, motor, waves, nucleus, universe. No film yet: b13 b14 b15 c3 c5 c6 c7 c8 c10 c12 p1 p2 p3 p6. B11 has a film in the OLD style since 24 Dec 02:45 (repro, film_b7.js, one picture per shot, voice made before the new speech check): redo it in the new style later.
- OWNER'S FEEDBACK 24 Dec 03:13 (after the nerves film: "much better than before"): (a) every thing that is NAMED must be seen and labelled (ovaries, adrenal glands, food going into the mouth); a label must touch the right organ; (b) no hard change of scene: the camera flies INTO the thing and arrives inside it, and flies back OUT the same way; (c) explain WHY in words and pictures (insulin lets glucose into the cells, so less stays in the blood); (d) many labels, and moving ARROWS that show what goes in and out (heat, gases, water, glucose); do not leave it to the imagination; (e) check every film against the list of the chapter, point by point.
- Player tools for this: the flight between two places is automatic (read from the corner line at:'Body > Liver > Cell': deeper = fly in, shorter = fly out; `go:'in'|'out'|'side'`, `to:[x,y,z]` point to fly into, `from:[x,y,z]` point to come out of). Arrows in a shot: `ar:[{j:[from sentence,to sentence,delay],p:[[x,y,z],...],c:colour,l:'label',at:.5,r:1}]`.
- More labels and arrows WITHOUT a new voice: film_l.js, IonFilm.L={id:[[/first words of a shot/,{lab:[…],ar:[…]}]]}. How to find the places: work/labels/bare.py draws each sentence without a label, with a grid of coordinates.
- What every scene needs (from the owner, 24 Dec): what leaves, what stays and what it becomes must be SHOWN and labelled; each new part of a film starts with title + question (title, sub); difficult ideas get an example that you can count. Model: film_n25.js (radioactivity).
- Extra scenes for a finished film: film_z1.js, IonFilm.Z[id]=()=>{splice shots}. Put "+k+z1" at the end of its file list in film.js, run node tools/filmlist.js, then record the voice again (the number of shots must match films/times.js).
- film_k.js = IonFilm.kit(K): beaker, tube, flask, burner, flame, bubbles, thermometer, screen, balance, syringe, powder, box of moving particles. Put 'k' first in the file list of a chemistry film. IonFilm.step(build,{id:[[from,to,seconds]]}) ties an old scene (that uses s.p) to the sentences. '@c' in a file list loads the 3D models of another subject. Clear liquids: opacity about .2, or things inside cannot be seen.
- New tools: `cj:[start camera, one camera for each sentence]`; in tick: s.j (number of the sentence), s.q (part of it), s.z (seconds); labels `[[from sentence, to sentence],'text',pos]`. IonFilm.W.body (film_man.js) = the real human body moved by data: vis, run, hl, bpm, rpm, br. IonFilm.W.flesh = wet tissue material. More scenes for a film: IonFilm.more in film_x1/x2 (not used when the film has full:1).
- body/*.bin = BodyParts3D (CC BY-SA 2.1 JP): keep the credit line under the film and body/LICENSE.txt. Sources and scripts: work/anat.
- VOICE: never cut the sound. tools/voice.py speaks a sentence again until the speech recogniser (sherpa-onnx whisper base.en in /tmp/asr) hears the right last words. `python3 tools/listen.py film:<id>` compares a finished film with its text. Sentences should not end in 'starch'.
- Fast way to make a chapter film: world build = `(K,x)=>x.stage('model id',{start values},{dust,glow,go})`; in a shot `v:{key: value or p=>value}` changes the 3D model; labels `x=>x.o.at('part',dy)`. White things: use grey colours, low env, bloom [.05,1.4]. Floors: rimi 0. Thumbnails: work/check/thumb.py id@shot:part.
- Films and lessons: the voice is the only clock (picture, words, music follow it); the voice waits until a 3D picture is ready; in lessons a part lights up when its name is spoken (`follow` in vid.js). tools/voice.py speaks one sentence (it avoids the 'uh' after a last f, v, th, sh, ch, j). Sound files carry their version in the name. Music: tools/score.py writes an orchestral score for each film at ONE steady level (Mo: never louder when nobody speaks); the student sets voice and music with two sliders (IonFilm.panel, also in the lessons). Tests: work/check/t146.py (lesson sync), t147.py (film sync), srv.py (server that can jump in sound files).

## New style of films (24 Dec 2026): use this for every film from now on
The owner did not like the older physics films: too fast, words not explained, numbers without names and units, sudden changes of topic, pictures not real enough, flat voice, the same music. The model for the new style is film_v1.js (P1 Motion).
- Every topic starts with a short introduction that links it to the topic before. Answer the questions a weak student asks in the head ("Then why does it not stop?").
- Every number is said with its name and its unit, and the calculation is written line by line on a board: `bd:[{j:[from,to,delay],h:'heading',calc:[[sentence,second,html,'an'|'sm']]}]`. Graphs: `bd:[{j,g:{X,Y,L,P,m}}]` (see graph() in film.js). New words: `wd:[[from,to,delay,'word','meaning']]`.
- Real places and surfaces: film_r.js (asphalt, wood, snow, balance, measuring cylinder with a readable scale, car). A world with `hdri:'park'` uses a photograph from real/ for the light and the background; `models:['car']` loads real/car.glb. Licences: real/CREDITS.txt, and the note under the film.
- A shot with a `title` starts a new part: it gets a button under the film and its own music. `mu:` is the mood of the music (curious, drive, focus, calm, wonder, epic), made by tools/score2.py.
- Voice: tools/voice2.py (add the film to NEW in tools/films.py). Look at the pictures of the car and other moving things from close by, from the side and from the front.
- SUBTITLES (owner, 25 Dec): never more than two lines, as in the cinema. film.js cut() makes parts of at most 72 letters; tools/subs.py finds in the voice when each part starts (films.py runs it by itself) and writes "c" into films/times.js.
- SOUND of an open page (25 Dec): old sound files stay for 4 days, because a page that is still open asks for them. If a sound file is missing, the film looks for a newer version and loads the page again.
- SILENT FILM (25 Dec): P7 had no sound because tools/filmlist.js gave the recorder 35 scenes, but the page showed 34 (an old file added one). film.js needs the same number of scenes in the film and in films/times.js; if not, it plays without voice and music. After every recording and before publishing run `python3 tests/t152.py` (it loads all films as the browser does). A film is now put together on a clean table (make() in film.js), so the order of opening films no longer matters, and an old file never replaces a film with nl:1.
- ACCURACY CHECK of a sentence like "minus twenty": the listening check drops the sign because it writes -20; this is not a fault of the voice.
- PUBLISHING: always `git fetch` and start from origin/main; only then run tools/bump.py. If index.html clashes, take the version from GitHub and run bump.py again. Never keep an older copy of index.html.
- After recording, compare the seconds in bd, wd and the animations with the real length of each sentence.
- Done: P1 (film_v1.js), P4 (film_v2.js), P2 (film_v3.js), P5 (film_v4.js), P6 (film_v5.js; both with the electric kit film_e.js), P7 (film_v6.js), P3 (film_v7.js; it has md(): balls that really push each other, for solids, liquids and gases). P9 (film_v8.js; planets, stars, galaxies and black hole by code). P8 (film_v9.js; nuclei, decays, dice, smoke alarm, paper factory, tracer, by code). All nine physics films are done. Chemistry: C1 (film_v10.js; water molecules, heating and cooling curves, diffusion), C2 (film_v11.js; shells, dot-and-cross pictures, salt lattice, diamond, graphite, metal by code), C3 (film_v12.js; the longer version, 37 scenes with ionic equations and state symbols, replaced the first one), C4 (film_v13.js), C5 (film_v14.js), C6 (film_v15.js), C7 (film_v16.js), B1 (film_v22.js), C8 (film_v17.js), B2 (film_v23.js), C9 (film_v18.js), B3 (film_v24.js), C10 (film_v19.js), B4 (film_v25.js), C11 (film_v20.js), B5 (film_v26.js), B6 (film_v27.js), C12 (film_v21.js), B7 (film_v28.js), B15 (film_v36.js), B8 (film_v29.js), B9 (film_v30.js), B12 (film_v33.js), B13 (film_v34.js), B14 (film_v35.js), B10 (film_v31.js), B11 (film_v32.js), B15 (film_v40.js). Films from C3 on have `fit:.8`: their event times were written for a slower voice, and film.js makes them faster. ALL 36 FILMS ARE DONE in the new style (25 Dec: P1 to P9, C1 to C12, B1 to B15). OWNER'S REVIEW, 25 Dec evening: the biology films are NOT good enough (toy trees, animals and people; one picture stays while the topic changes). They reused the worlds of the old films. To be made again with new, realistic worlds, in this order: B15, B14, B13, then B2, B3, B4, B5, B11, B12; B1 and B6 to B10 need more changes of picture. Rule: every new thing that is said gets its own picture; check several moments of every scene, not one. Realistic trees: npm @dgreenheck/ez-tree (MIT), test scene in tools/render3d/forest_test.js. B15 is DONE this way (film_v40.js, 25 Dec) and is the model for the others; the owner looks at it first. New kit: film_n.js (IonFilm.N: land, grass, trees, water, rain, living animals), vendor/zoo.js (animaJS), real/trees.glb, real/zoo/*.glb (+ .gz copies: make them again with gzip -9 -k after a change). More free animals: github maxliebscher/animaJS (tools/pick.mjs), henry-luo/polyaqua, polyanimal, polyflora, all MIT. Lists are shown as a quick row of pictures, never over one picture. In a fresh container, run `sh tools/voice_setup.sh` first: it downloads the voice, the listening check and the sound font for the music to /tmp (25 Dec). The owner chose voice 1 (the woman, the one in voice2.py). Always publish a film only when its new sound is ready: until then the live film would have no voice.
- Before recording a film, compare it with the self-evaluation list at the end of the textbook chapter and with the chapter text (the owner asked for this on 24 Dec), and with chapters/pN.js for the syllabus. P1, P2, P4, P5, P6 and P7 were compared on 24 Dec; the missing points were added (spring constant, principle of moments, gravitational field strength, mean value, nuclear fission, medium, energy = current × voltage × time, 1/R formula). Book content that is not in the syllabus gets "Extra (not examinable)" in the corner line.
