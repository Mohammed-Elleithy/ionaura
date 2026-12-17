# Builds the public pages (schools, about, privacy, trust) in English, Portuguese (pt-PT) and Spanish (es-ES).
# Run from the repo root: python3 tools/pages.py
import html
LANGS = ['en', 'pt', 'es']
HL = {'en': 'en', 'pt': 'pt-PT', 'es': 'es-ES'}
NAME = {'en': 'English', 'pt': 'Português', 'es': 'Español'}
MAIL = 'moellaithy96@gmail.com'
CSS = """*{box-sizing:border-box}body{margin:0;font:17px/1.65 Inter,system-ui,sans-serif;color:#102a2e;background:#f6faf8}a{color:#0b7a5c}
header{background:#0b2e33;color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;gap:10px}header a.lo{color:#fff;text-decoration:none;font-weight:700;font-size:20px}header .au{color:#ffd23f}
.lng a{color:#cfe5dd;margin-left:10px;font-weight:600;text-decoration:none}.lng a.on{color:#ffd23f}
main{max-width:860px;margin:0 auto;padding:24px 20px 60px}h1{font-size:34px;line-height:1.2;margin:.4em 0}h2{margin-top:36px;border-bottom:2px solid #d6ebe2;padding-bottom:6px}
.cta{display:inline-block;background:#ffd23f;color:#102a2e;font-weight:700;padding:12px 20px;border-radius:12px;text-decoration:none;margin:10px 0}
.tip{background:#fff7d6;border-left:4px solid #ffd23f;padding:8px 12px;border-radius:6px;margin:8px 0}.note{color:#567;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.card{background:#fff;border:1px solid #d6ebe2;border-radius:14px;padding:16px}.card b{display:block;font-size:19px}
footer{text-align:center;color:#567;font-size:14px;padding:30px}.hero{background:#0b2e33;color:#fff;border-radius:18px;padding:28px 24px;margin:10px 0 24px}.hero h1{color:#fff}.hero p{color:#cfe5dd;font-size:19px}
.pill{display:inline-block;background:#e7f4ee;color:#0b7a5c;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:700;margin-bottom:6px}li{margin:6px 0}"""

def fn(page, l):
    return f"{page}.html" if l == 'en' else f"{page}.{l}.html"

UI = {
 'en': {'home': 'Ionaura', 'guides': 'Revision guides', 'schools': 'For schools', 'about': 'About', 'privacy': 'Privacy', 'trust': 'Trust centre', 'upd': 'Last updated: 17 December 2026', 'back': 'Back to Ionaura'},
 'pt': {'home': 'Ionaura', 'guides': 'Guias de revisão', 'schools': 'Para escolas', 'about': 'Sobre', 'privacy': 'Privacidade', 'trust': 'Centro de confiança', 'upd': 'Última atualização: 17 de dezembro de 2026', 'back': 'Voltar ao Ionaura'},
 'es': {'home': 'Ionaura', 'guides': 'Guías de repaso', 'schools': 'Para colegios', 'about': 'Acerca de', 'privacy': 'Privacidad', 'trust': 'Centro de confianza', 'upd': 'Última actualización: 17 de diciembre de 2026', 'back': 'Volver a Ionaura'},
}

def page(name, l, title, desc, body):
    alts = ''.join(f'<link rel="alternate" hreflang="{HL[x]}" href="https://ionaura.app/{fn(name, x)}">' for x in LANGS)
    alts += f'<link rel="alternate" hreflang="x-default" href="https://ionaura.app/{fn(name, "en")}">'
    sw = ''.join(f'<a href="/{fn(name, x)}" class="{"on" if x == l else ""}" lang="{HL[x]}" onclick="try{{localStorage.setItem(\'ion-lang\',\'{x}\')}}catch(e){{}}">{NAME[x]}</a>' for x in LANGS)
    u = UI[l]
    foot = f'<a href="/">{u["home"]}</a> · <a href="/guides/">{u["guides"]}</a> · <a href="/{fn("schools", l)}">{u["schools"]}</a> · <a href="/{fn("about", l)}">{u["about"]}</a> · <a href="/{fn("privacy", l)}">{u["privacy"]}</a> · <a href="/{fn("trust", l)}">{u["trust"]}</a>'
    return f'''<!DOCTYPE html><html lang="{HL[l]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#0b2e33"><meta name="description" content="{html.escape(desc)}"><link rel="canonical" href="https://ionaura.app/{fn(name, l)}">{alts}<style>{CSS}</style></head><body><header><a class="lo" href="/">Ion<span class="au">aura</span></a><nav class="lng" aria-label="Language">{sw}</nav></header><main>
{body}
</main><footer>{foot}</footer></body></html>
'''

def cards(items):
    return '<div class="grid">' + ''.join(f'<div class="card">{f"<span class=pill>{p}</span>" if p else ""}<b>{h}</b>{t}</div>' for p, h, t in items) + '</div>'

def ul(items):
    return '<ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'

# ---------------- For schools ----------------
S = {
'en': dict(title='Ionaura for schools: IGCSE practice, homework, assessments and reports in one place',
 desc='Ionaura saves teachers hours every week: self-marking homework, one-click material sharing, mock exam grids, predicted grades, term reports, safe messaging with students and parents. Built by an IGCSE teacher. Data stored in the EU.',
 h1='Give your teachers their weekends back',
 lead='Ionaura marks the homework, shares your material in one click, turns mock marks into grades and feedback, drafts the term reports and keeps every student\'s record in one place, with safe messaging for students and parents. Built by a Cambridge IGCSE science teacher. In English, Portuguese and Spanish.',
 cta='Try it now', t1='For teachers', c1=[
  ('Materials', 'Share material in one click', 'Drag slides, PDFs, worksheets, videos or links onto your class. Students see them at once, tick them done, and due dates appear in their calendar. Works for any subject.'),
  ('Homework', 'Homework that marks itself', 'Interactive, exam-style science questions with simulators and graphs. Set mixed or personalised homework in a minute: every student gets questions from their own weak spots.'),
  ('Assessments', 'Mock exams in minutes', 'Type marks into one grid. Totals, percentages, grades, class averages and the hardest questions appear as you type, with feedback sheets and a spreadsheet export.'),
  ('Reports', 'Reports that write themselves', 'Term reports drafted from each student\'s practice, homework, assessments and your notes. You edit; Ionaura keeps every report.'),
  ('Predictions', 'Predicted grades with evidence', 'Every prediction combines mocks, tests, homework and practice, with a confidence level. Override with your own judgement and a reason.'),
  ('Messages', 'Safe messaging', 'Message students and their parents, or post a class announcement. No chat between students, every message can be reported, and the school can read messages.')],
 t2='For students', c2=[
  ('', 'Learn by doing', 'Simulators, drag-and-drop diagrams, graph plotting and instant feedback, not walls of text.'),
  ('', 'Always know what to do next', 'A revision plan to exam day, a "fix my mistakes" queue and holiday challenges with a class race, all limited to the topics the class has covered.'),
  ('', 'Motivation built in', 'Aura, ranks, streaks, house points and class-only leaderboards (first name and initial only).')],
 t3='For parents, heads of department and schools', c3=[
  ('', 'Parent accounts', 'Parents link to their child with a code and see homework, progress and released results, and can message the teachers.'),
  ('', 'Department and school view', 'Every class side by side: activity, scores, homework completion and the weakest topics. Read-only. A shared school calendar for staff.'),
  ('', 'Privacy and safety first', 'Data stored in the EU, server-checked scores, no adverts inside the app, encrypted nightly backups. See the <a href="/trust.html">trust centre</a>.')],
 t4='Courses', p4='Cambridge IGCSE Co-ordinated Sciences (Double Award) 0654: Biology, Chemistry and Physics, growing chapter by chapter, with 16 interactive practicals. Materials, assessments, reports, predicted grades, calendar and messages work for any subject.',
 t5='Pilot programme', p5='Ionaura is free for teachers and schools during the pilot. We are looking for departments that want to help shape it.',
 steps=['Create a teacher account at <a href="/">ionaura.app</a> with your school email. We check it and approve you.', 'Create your classes and give students the code (or print join slips with a QR code).', 'Upload your first material or set your first homework. Most teachers are up and running in one lesson.'],
 t6='Contact', p6='Questions, a demo, or a pilot for your department:',
 tip='Ionaura is independent. It is not affiliated with or endorsed by Cambridge University Press &amp; Assessment. All questions are original.'),
'pt': dict(title='Ionaura para escolas: prática IGCSE, trabalhos de casa, avaliações e relatórios num só lugar',
 desc='O Ionaura poupa horas aos professores todas as semanas: trabalhos que se corrigem sozinhos, partilha de materiais num clique, grelhas de exames simulados, notas previstas, relatórios e mensagens seguras com alunos e encarregados de educação. Dados guardados na UE.',
 h1='Devolva os fins de semana aos seus professores',
 lead='O Ionaura corrige os trabalhos de casa, partilha os seus materiais num clique, transforma as notas dos simulados em classificações e feedback, escreve os relatórios do período e guarda o registo de cada aluno num só lugar, com mensagens seguras para alunos e encarregados de educação. Criado por um professor de ciências Cambridge IGCSE. Em inglês, português e espanhol.',
 cta='Experimentar agora', t1='Para professores', c1=[
  ('Materiais', 'Partilhe materiais num clique', 'Arraste apresentações, PDF, fichas, vídeos ou links para a turma. Os alunos veem-nos logo, marcam-nos como feitos e os prazos aparecem no calendário. Funciona para qualquer disciplina.'),
  ('Trabalhos', 'Trabalhos que se corrigem sozinhos', 'Perguntas de ciências interativas ao estilo do exame, com simuladores e gráficos. Marque trabalhos mistos ou personalizados num minuto: cada aluno recebe perguntas dos seus pontos fracos.'),
  ('Avaliações', 'Simulados em minutos', 'Escreva as notas numa grelha. Totais, percentagens, classificações, médias da turma e as perguntas mais difíceis aparecem enquanto escreve, com fichas de feedback e exportação para folha de cálculo.'),
  ('Relatórios', 'Relatórios que se escrevem sozinhos', 'Relatórios do período redigidos a partir da prática, trabalhos, avaliações e das suas notas. Você edita; o Ionaura guarda todos.'),
  ('Previsões', 'Notas previstas com evidências', 'Cada previsão junta simulados, testes, trabalhos e prática, com um nível de confiança. Pode alterá-la com o seu juízo profissional e um motivo.'),
  ('Mensagens', 'Mensagens seguras', 'Envie mensagens aos alunos e encarregados de educação, ou publique avisos para a turma. Sem conversas entre alunos, todas as mensagens podem ser denunciadas e a escola pode lê-las.')],
 t2='Para alunos', c2=[
  ('', 'Aprender fazendo', 'Simuladores, diagramas de arrastar e largar, gráficos e feedback imediato, em vez de páginas de texto.'),
  ('', 'Saber sempre o que fazer a seguir', 'Um plano de revisão até ao exame, uma lista para corrigir erros e desafios de férias com corrida da turma, tudo limitado aos temas já dados.'),
  ('', 'Motivação incluída', 'Aura, níveis, sequências, pontos de casa e classificações só da turma (primeiro nome e inicial).')],
 t3='Para encarregados de educação, coordenadores e escolas', c3=[
  ('', 'Contas de encarregados de educação', 'Ligam-se ao educando com um código, veem trabalhos, progresso e resultados divulgados, e podem enviar mensagens aos professores.'),
  ('', 'Vista de departamento e de escola', 'Todas as turmas lado a lado: atividade, resultados, trabalhos entregues e temas mais fracos. Só leitura. Calendário da escola partilhado com os professores.'),
  ('', 'Privacidade e segurança primeiro', 'Dados guardados na UE, pontuações verificadas no servidor, sem publicidade dentro da aplicação, cópias de segurança encriptadas todas as noites. Veja o <a href="/trust.pt.html">centro de confiança</a>.')],
 t4='Cursos', p4='Cambridge IGCSE Co-ordinated Sciences (Double Award) 0654: Biologia, Química e Física, a crescer capítulo a capítulo, com 16 práticas interativas. Materiais, avaliações, relatórios, notas previstas, calendário e mensagens funcionam para qualquer disciplina.',
 t5='Programa piloto', p5='O Ionaura é gratuito para professores e escolas durante o piloto. Procuramos departamentos que queiram ajudar a construí-lo.',
 steps=['Crie uma conta de professor em <a href="/">ionaura.app</a> com o email da escola. Nós verificamos e aprovamos.', 'Crie as suas turmas e dê o código aos alunos (ou imprima papéis de entrada com código QR).', 'Carregue o primeiro material ou marque o primeiro trabalho. A maioria dos professores começa numa só aula.'],
 t6='Contacto', p6='Perguntas, uma demonstração ou um piloto para o seu departamento:',
 tip='O Ionaura é independente. Não tem ligação nem é aprovado pela Cambridge University Press &amp; Assessment. Todas as perguntas são originais.'),
'es': dict(title='Ionaura para colegios: práctica IGCSE, deberes, evaluaciones e informes en un solo lugar',
 desc='Ionaura ahorra horas a los profesores cada semana: deberes que se corrigen solos, compartir materiales en un clic, tablas de simulacros, notas previstas, informes y mensajería segura con alumnos y familias. Datos guardados en la UE.',
 h1='Devuelve los fines de semana a tus profesores',
 lead='Ionaura corrige los deberes, comparte tus materiales en un clic, convierte las notas de los simulacros en calificaciones y comentarios, redacta los informes del trimestre y guarda el expediente de cada alumno en un solo lugar, con mensajería segura para alumnos y familias. Creado por un profesor de ciencias Cambridge IGCSE. En inglés, portugués y español.',
 cta='Pruébalo ahora', t1='Para profesores', c1=[
  ('Materiales', 'Comparte materiales en un clic', 'Arrastra presentaciones, PDF, fichas, vídeos o enlaces a tu clase. Los alumnos los ven al instante, los marcan como hechos y las fechas de entrega aparecen en su calendario. Sirve para cualquier asignatura.'),
  ('Deberes', 'Deberes que se corrigen solos', 'Preguntas de ciencias interactivas al estilo del examen, con simuladores y gráficas. Pon deberes mixtos o personalizados en un minuto: cada alumno recibe preguntas de sus puntos débiles.'),
  ('Evaluaciones', 'Simulacros en minutos', 'Escribe las notas en una tabla. Totales, porcentajes, calificaciones, medias de la clase y las preguntas más difíciles aparecen mientras escribes, con fichas de comentarios y exportación a hoja de cálculo.'),
  ('Informes', 'Informes que se escriben solos', 'Informes del trimestre redactados a partir de la práctica, los deberes, las evaluaciones y tus notas. Tú los editas; Ionaura los guarda todos.'),
  ('Previsiones', 'Notas previstas con evidencias', 'Cada previsión combina simulacros, exámenes, deberes y práctica, con un nivel de confianza. Puedes cambiarla con tu criterio profesional y un motivo.'),
  ('Mensajes', 'Mensajería segura', 'Escribe a alumnos y familias, o publica avisos para la clase. Sin chat entre alumnos, todos los mensajes se pueden denunciar y el colegio puede leerlos.')],
 t2='Para alumnos', c2=[
  ('', 'Aprender haciendo', 'Simuladores, diagramas de arrastrar y soltar, gráficas y respuesta inmediata, en lugar de páginas de texto.'),
  ('', 'Saber siempre qué hacer después', 'Un plan de repaso hasta el examen, una lista para corregir errores y retos de vacaciones con carrera de la clase, todo limitado a los temas ya vistos.'),
  ('', 'Motivación incluida', 'Aura, rangos, rachas, puntos de casa y clasificaciones solo de la clase (nombre e inicial).')],
 t3='Para familias, jefes de departamento y colegios', c3=[
  ('', 'Cuentas para familias', 'Se vinculan a su hijo/a con un código, ven deberes, progreso y notas publicadas, y pueden escribir a los profesores.'),
  ('', 'Vista de departamento y de colegio', 'Todas las clases juntas: actividad, notas, deberes entregados y temas más flojos. Solo lectura. Calendario del colegio compartido con el profesorado.'),
  ('', 'Privacidad y seguridad primero', 'Datos guardados en la UE, notas verificadas en el servidor, sin publicidad dentro de la aplicación, copias de seguridad cifradas cada noche. Consulta el <a href="/trust.es.html">centro de confianza</a>.')],
 t4='Cursos', p4='Cambridge IGCSE Co-ordinated Sciences (Double Award) 0654: Biología, Química y Física, creciendo capítulo a capítulo, con 16 prácticas interactivas. Materiales, evaluaciones, informes, notas previstas, calendario y mensajes sirven para cualquier asignatura.',
 t5='Programa piloto', p5='Ionaura es gratis para profesores y colegios durante el piloto. Buscamos departamentos que quieran ayudar a darle forma.',
 steps=['Crea una cuenta de profesor en <a href="/">ionaura.app</a> con el email de tu colegio. Lo revisamos y te aprobamos.', 'Crea tus clases y da el código a los alumnos (o imprime fichas de acceso con código QR).', 'Sube tu primer material o pon tus primeros deberes. La mayoría de profesores empieza en una sola clase.'],
 t6='Contacto', p6='Preguntas, una demostración o un piloto para tu departamento:',
 tip='Ionaura es independiente. No está afiliado ni respaldado por Cambridge University Press &amp; Assessment. Todas las preguntas son originales.'),
}

# ---------------- About ----------------
A = {
'en': dict(title='About Ionaura', desc='Ionaura is an interactive science practice and homework platform for secondary students, teachers, parents and schools.',
 p1='Ionaura is an interactive science practice and homework platform for secondary students. Students answer exam-style questions with instant feedback, earn "aura" and house points, and complete homework and challenges set by their teachers. Teachers share materials, set homework, record assessments and write reports; parents follow their child\'s progress; schools see every class.',
 p2='All questions are written for Ionaura in the style of IGCSE exam papers: multiple choice, structured questions, calculations, graphs and practical skills. They are not copied from past papers. Ionaura is not affiliated with or endorsed by Cambridge University Press &amp; Assessment.',
 h='What is included', li=['Interactive simulations (diffusion, osmosis, enzymes, photosynthesis and more) and 16 interactive practicals', 'Practice and exam modes, a revision plan and a "fix my mistakes" queue', 'Homework with automatic marking, holiday challenges and house points', 'Materials, calendar and safe messaging for teachers, students and parents', 'The interface in English, Portuguese and Spanish', 'Free <a href="/guides/">revision guides</a>'],
 hc='Contact', pc='Questions or feedback:'),
'pt': dict(title='Sobre o Ionaura', desc='O Ionaura é uma plataforma interativa de prática de ciências e trabalhos de casa para alunos do secundário, professores, encarregados de educação e escolas.',
 p1='O Ionaura é uma plataforma interativa de prática de ciências e trabalhos de casa para alunos do ensino secundário. Os alunos respondem a perguntas ao estilo do exame com feedback imediato, ganham «aura» e pontos de casa, e fazem trabalhos e desafios marcados pelos professores. Os professores partilham materiais, marcam trabalhos, registam avaliações e escrevem relatórios; os encarregados de educação acompanham o progresso do educando; as escolas veem todas as turmas.',
 p2='Todas as perguntas são escritas para o Ionaura ao estilo das provas IGCSE: escolha múltipla, perguntas estruturadas, cálculos, gráficos e competências práticas. Não são copiadas de exames anteriores. O Ionaura não tem ligação nem é aprovado pela Cambridge University Press &amp; Assessment.',
 h='O que inclui', li=['Simulações interativas (difusão, osmose, enzimas, fotossíntese e mais) e 16 práticas interativas', 'Modos de prática e de exame, um plano de revisão e uma lista para corrigir erros', 'Trabalhos de casa corrigidos automaticamente, desafios de férias e pontos de casa', 'Materiais, calendário e mensagens seguras para professores, alunos e encarregados de educação', 'A interface em inglês, português e espanhol', '<a href="/guides/">Guias de revisão</a> gratuitos (em inglês)'],
 hc='Contacto', pc='Perguntas ou sugestões:'),
'es': dict(title='Acerca de Ionaura', desc='Ionaura es una plataforma interactiva de práctica de ciencias y deberes para alumnos de secundaria, profesores, familias y colegios.',
 p1='Ionaura es una plataforma interactiva de práctica de ciencias y deberes para alumnos de secundaria. Los alumnos responden preguntas al estilo del examen con respuesta inmediata, ganan «aura» y puntos de casa, y hacen los deberes y retos que ponen sus profesores. Los profesores comparten materiales, ponen deberes, registran evaluaciones y escriben informes; las familias siguen el progreso de sus hijos; los colegios ven todas las clases.',
 p2='Todas las preguntas están escritas para Ionaura al estilo de los exámenes IGCSE: opción múltiple, preguntas estructuradas, cálculos, gráficas y habilidades prácticas. No están copiadas de exámenes anteriores. Ionaura no está afiliado ni respaldado por Cambridge University Press &amp; Assessment.',
 h='Qué incluye', li=['Simulaciones interactivas (difusión, ósmosis, enzimas, fotosíntesis y más) y 16 prácticas interactivas', 'Modos de práctica y de examen, un plan de repaso y una lista para corregir errores', 'Deberes con corrección automática, retos de vacaciones y puntos de casa', 'Materiales, calendario y mensajería segura para profesores, alumnos y familias', 'La interfaz en inglés, portugués y español', '<a href="/guides/">Guías de repaso</a> gratis (en inglés)'],
 hc='Contacto', pc='Preguntas o comentarios:'),
}

# ---------------- Privacy ----------------
P = {
'en': dict(title='Privacy notice · Ionaura', desc='Privacy notice for Ionaura: what data is collected, why, who can see it, where it is stored, how long it is kept and your rights.', h1='Privacy notice',
 intro=f'Ionaura helps students practise IGCSE science, do homework and revise, and helps teachers, parents and schools follow their progress. It is run by Mohammed Elleithy (Mr. Mo), a science teacher in Portugal, as his own independent website. Contact: <a href="mailto:{MAIL}">{MAIL}</a>.',
 sec=[('What we collect', ['<b>Everyone:</b> name, email address and password (stored encrypted: nobody can read it), the type of account and your language choice.', '<b>Students:</b> the class you join; your answers and marks, including long answers and drawings; homework hand-ins; calendar items; messages you send to your teachers.', '<b>Teachers:</b> your subject and school; the classes, homework, materials, assessments, marks, notes, reports, calendar items and messages you create.', '<b>Parents:</b> which child you are linked to and messages you send to their teachers.']),
  ('Why', ['To let you log in, save and mark work, show teachers how their classes are doing, work out house points, run class challenges, let parents follow their child, and let teachers, students and parents message each other. Nothing else. We do not use your data for advertising and we never sell it.']),
  ('Who can see it', ['<b>Students</b> see their own work, the class leaderboard (first name and surname initial only) and their own messages. Students cannot see each other\'s work and cannot message each other.', '<b>Teachers</b> see the students in their own classes, their answers and marks, and linked parents\' names.', '<b>Parents</b> see their linked child\'s homework, progress, challenge progress and test results the teacher has released, not the child\'s messages or teacher notes.', '<b>Schools</b> see their own teachers\' classes and can read messages their teachers are part of, for safeguarding.']),
  ('Messages and safety', ['Teachers can message their students and those students\' parents and post class announcements. Students and parents can message only their (child\'s) teachers. There is no chat between students. Every message can be reported. Teacher and school accounts use a school email and are checked by a person; students enter a class only after their teacher approves them.']),
  ('Where it is stored', ['On Supabase (database, files and logins) in Ireland, in the European Union. The website is served by GitHub Pages. Account emails are sent by Brevo (France, EU). An encrypted nightly backup is kept for 30 days on GitHub (USA); it is encrypted before it leaves the database and only Ionaura holds the key.']),
  ('Advertising and AI', ['There are no adverts inside Ionaura. The free public revision guides may show non-personalised Google adverts. Ionaura does not send any student work to an AI service; if this ever changes, this notice will say exactly what is sent and why, before it happens.']),
  ('How long we keep it', ['Until the end of the school year after the student finishes the course, or sooner if you ask. Backups are deleted after 30 days.']),
  ('Your rights', [f'You can ask to see, correct, download or delete your data at any time by emailing <a href="mailto:{MAIL}">{MAIL}</a>. You can also complain to the Portuguese data protection authority (CNPD, cnpd.pt) or the one in your own country.'])]),
'pt': dict(title='Aviso de privacidade · Ionaura', desc='Aviso de privacidade do Ionaura: que dados recolhemos, porquê, quem os vê, onde ficam guardados, durante quanto tempo e os seus direitos.', h1='Aviso de privacidade',
 intro=f'O Ionaura ajuda os alunos a praticar ciências IGCSE, fazer trabalhos de casa e rever, e ajuda professores, encarregados de educação e escolas a acompanhar o seu progresso. É gerido por Mohammed Elleithy (Mr. Mo), professor de ciências em Portugal, como site independente. Contacto: <a href="mailto:{MAIL}">{MAIL}</a>.',
 sec=[('O que recolhemos', ['<b>Todos:</b> nome, email e palavra-passe (guardada encriptada: ninguém a consegue ler), o tipo de conta e o idioma escolhido.', '<b>Alunos:</b> a turma em que entra; as suas respostas e notas, incluindo respostas longas e desenhos; trabalhos entregues; itens do calendário; mensagens que envia aos professores.', '<b>Professores:</b> a disciplina e a escola; as turmas, trabalhos, materiais, avaliações, notas, apontamentos, relatórios, itens do calendário e mensagens que cria.', '<b>Encarregados de educação:</b> o educando a que está ligado e as mensagens que envia aos professores.']),
  ('Porquê', ['Para poder entrar, guardar e corrigir trabalho, mostrar aos professores como estão as turmas, calcular pontos de casa, fazer desafios, permitir que os encarregados acompanhem o educando, e que professores, alunos e encarregados troquem mensagens. Mais nada. Não usamos os seus dados para publicidade e nunca os vendemos.']),
  ('Quem pode ver', ['<b>Os alunos</b> veem o seu próprio trabalho, a classificação da turma (só primeiro nome e inicial do apelido) e as suas mensagens. Não veem o trabalho dos colegas e não podem enviar mensagens uns aos outros.', '<b>Os professores</b> veem os alunos das suas turmas, as respostas e notas, e os nomes dos encarregados ligados.', '<b>Os encarregados de educação</b> veem os trabalhos, o progresso, os desafios e os resultados divulgados do educando, mas não as mensagens dele nem os apontamentos dos professores.', '<b>As escolas</b> veem as turmas dos seus professores e podem ler as mensagens em que os seus professores participam, por razões de proteção.']),
  ('Mensagens e segurança', ['Os professores podem enviar mensagens aos alunos e aos respetivos encarregados e publicar avisos para a turma. Alunos e encarregados só podem enviar mensagens aos professores (do educando). Não há conversas entre alunos. Qualquer mensagem pode ser denunciada. As contas de professores e escolas usam um email da escola e são verificadas por uma pessoa; os alunos só entram numa turma depois de o professor os aprovar.']),
  ('Onde ficam guardados', ['No Supabase (base de dados, ficheiros e contas) na Irlanda, na União Europeia. O site é servido pelo GitHub Pages. Os emails da conta são enviados pela Brevo (França, UE). É guardada uma cópia de segurança encriptada todas as noites, durante 30 dias, no GitHub (EUA); é encriptada antes de sair da base de dados e só o Ionaura tem a chave.']),
  ('Publicidade e IA', ['Não há publicidade dentro do Ionaura. Os guias de revisão públicos e gratuitos podem mostrar anúncios não personalizados da Google. O Ionaura não envia trabalho dos alunos a nenhum serviço de IA; se isso mudar, este aviso dirá exatamente o que é enviado e porquê, antes de acontecer.']),
  ('Durante quanto tempo', ['Até ao fim do ano letivo seguinte ao fim do curso do aluno, ou antes, se o pedir. As cópias de segurança são apagadas ao fim de 30 dias.']),
  ('Os seus direitos', [f'Pode pedir para ver, corrigir, descarregar ou apagar os seus dados a qualquer momento, por email para <a href="mailto:{MAIL}">{MAIL}</a>. Pode também apresentar queixa à Comissão Nacional de Proteção de Dados (CNPD, cnpd.pt).'])]),
'es': dict(title='Aviso de privacidad · Ionaura', desc='Aviso de privacidad de Ionaura: qué datos recogemos, por qué, quién los ve, dónde se guardan, cuánto tiempo y tus derechos.', h1='Aviso de privacidad',
 intro=f'Ionaura ayuda a los alumnos a practicar ciencias IGCSE, hacer deberes y repasar, y ayuda a profesores, familias y colegios a seguir su progreso. Lo gestiona Mohammed Elleithy (Mr. Mo), profesor de ciencias en Portugal, como sitio independiente. Contacto: <a href="mailto:{MAIL}">{MAIL}</a>.',
 sec=[('Qué recogemos', ['<b>Todos:</b> nombre, email y contraseña (guardada cifrada: nadie puede leerla), el tipo de cuenta y el idioma elegido.', '<b>Alumnos:</b> la clase a la que te unes; tus respuestas y notas, incluidas respuestas largas y dibujos; deberes entregados; elementos del calendario; mensajes que envías a tus profesores.', '<b>Profesores:</b> tu asignatura y colegio; las clases, deberes, materiales, evaluaciones, notas, apuntes, informes, elementos del calendario y mensajes que creas.', '<b>Familias:</b> a qué hijo/a estás vinculado y los mensajes que envías a sus profesores.']),
  ('Por qué', ['Para que puedas iniciar sesión, guardar y corregir trabajo, mostrar a los profesores cómo van sus clases, calcular puntos de casa, organizar retos, permitir que las familias sigan a sus hijos y que profesores, alumnos y familias se escriban. Nada más. No usamos tus datos para publicidad y nunca los vendemos.']),
  ('Quién puede verlo', ['<b>Los alumnos</b> ven su propio trabajo, la clasificación de la clase (solo nombre e inicial del apellido) y sus mensajes. No ven el trabajo de los demás y no pueden escribirse entre ellos.', '<b>Los profesores</b> ven a los alumnos de sus clases, sus respuestas y notas, y los nombres de las familias vinculadas.', '<b>Las familias</b> ven los deberes, el progreso, los retos y las notas publicadas de su hijo/a, pero no sus mensajes ni los apuntes de los profesores.', '<b>Los colegios</b> ven las clases de sus profesores y pueden leer los mensajes en los que participan sus profesores, por motivos de protección.']),
  ('Mensajes y seguridad', ['Los profesores pueden escribir a sus alumnos y a sus familias y publicar avisos para la clase. Alumnos y familias solo pueden escribir a los profesores (de su hijo/a). No hay chat entre alumnos. Cualquier mensaje se puede denunciar. Las cuentas de profesores y colegios usan un email del colegio y las revisa una persona; los alumnos solo entran en una clase cuando su profesor los aprueba.']),
  ('Dónde se guarda', ['En Supabase (base de datos, archivos y cuentas) en Irlanda, en la Unión Europea. La web se sirve desde GitHub Pages. Los emails de la cuenta los envía Brevo (Francia, UE). Cada noche se guarda una copia de seguridad cifrada durante 30 días en GitHub (EE. UU.); se cifra antes de salir de la base de datos y solo Ionaura tiene la clave.']),
  ('Publicidad e IA', ['No hay publicidad dentro de Ionaura. Las guías de repaso públicas y gratuitas pueden mostrar anuncios no personalizados de Google. Ionaura no envía trabajo de los alumnos a ningún servicio de IA; si eso cambia, este aviso dirá exactamente qué se envía y por qué, antes de que ocurra.']),
  ('Cuánto tiempo lo guardamos', ['Hasta el final del curso escolar siguiente a que el alumno termine, o antes si lo pides. Las copias de seguridad se borran a los 30 días.']),
  ('Tus derechos', [f'Puedes pedir ver, corregir, descargar o borrar tus datos en cualquier momento escribiendo a <a href="mailto:{MAIL}">{MAIL}</a>. También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es) o la autoridad de tu país.'])]),
}

# ---------------- Trust ----------------
T = {
'en': dict(title='Trust centre · Ionaura', desc='Ionaura trust centre for schools: security, data protection, subprocessors, safeguarding, AI use and accessibility.', h1='Trust centre',
 intro='This page is for schools, teachers and parents who want to know how Ionaura protects students. It describes what is in place today. Ionaura does not yet hold formal security certifications and does not claim them.',
 sec=[('Security in place', ['Every account confirms its email address. Teacher and school accounts must use a school email domain and are approved by a person.', 'Students join a class only after the teacher approves them.', 'Database row-level security on every table: each person can only read and change what their role allows. The website only ever uses the public key.', 'Scores are checked on the server: marks are capped, first tries and question types are decided by the server, and impossibly fast answers are marked as rushed. Teachers see an "Answer checks" report.', 'Files teachers upload are private to their class and opened with short-lived links.', 'Rate limits on answers and sign-in emails. Encrypted nightly database backups, kept for 30 days.', 'No adverts and no tracking inside the logged-in app.']),
  ('Subprocessors', ['<b>Supabase</b>: database, file storage and logins, in Ireland (EU).', '<b>GitHub</b> (USA): hosts the website code and keeps the encrypted backups.', '<b>Brevo</b> (France, EU): sends account emails.', '<b>Google</b>: adverts on the public revision guides only, non-personalised. Never inside the app.']),
  ('Safeguarding', ['No messaging between students. Students and parents can only message their (child\'s) teachers.', 'Schools can read messages their teachers are part of. Every message has a Report button.', 'Leaderboards show first name and surname initial only, and only within the class.']),
  ('Artificial intelligence', ['No AI service receives student data today. Any future AI feature will support teachers, never replace their decisions, will be documented here before it is switched on, and can be turned off by the school.']),
  ('Accessibility and languages', ['Ionaura works with a keyboard and screen readers, with readable contrast and text that resizes. The interface is available in English, Portuguese and Spanish. If something does not work for you, tell us and we will fix it.']),
  ('Data protection and contact', [f'Read the <a href="/privacy.html">privacy notice</a>. For a Data Processing Agreement, a permissions overview, a security questionnaire, or to report a security or safeguarding concern, email <a href="mailto:{MAIL}">{MAIL}</a>. We reply within two school days.'])]),
'pt': dict(title='Centro de confiança · Ionaura', desc='Centro de confiança do Ionaura para escolas: segurança, proteção de dados, subcontratantes, proteção de menores, uso de IA e acessibilidade.', h1='Centro de confiança',
 intro='Esta página é para escolas, professores e encarregados de educação que querem saber como o Ionaura protege os alunos. Descreve o que existe hoje. O Ionaura ainda não tem certificações formais de segurança e não as reivindica.',
 sec=[('Segurança em vigor', ['Todas as contas confirmam o email. As contas de professores e escolas têm de usar um domínio de email da escola e são aprovadas por uma pessoa.', 'Os alunos só entram numa turma depois de o professor os aprovar.', 'Segurança ao nível das linhas em todas as tabelas da base de dados: cada pessoa só lê e altera o que o seu papel permite. O site usa apenas a chave pública.', 'As pontuações são verificadas no servidor: as cotações são limitadas, as primeiras tentativas e os tipos de pergunta são decididos pelo servidor e as respostas impossivelmente rápidas são marcadas como apressadas. Os professores veem um relatório de verificação de respostas.', 'Os ficheiros carregados pelos professores são privados da turma e abertos com links de curta duração.', 'Limites de frequência nas respostas e nos emails de acesso. Cópias de segurança encriptadas todas as noites, guardadas 30 dias.', 'Sem publicidade e sem rastreamento dentro da aplicação.']),
  ('Subcontratantes', ['<b>Supabase</b>: base de dados, ficheiros e contas, na Irlanda (UE).', '<b>GitHub</b> (EUA): aloja o código do site e guarda as cópias de segurança encriptadas.', '<b>Brevo</b> (França, UE): envia os emails da conta.', '<b>Google</b>: anúncios só nos guias de revisão públicos, não personalizados. Nunca dentro da aplicação.']),
  ('Proteção de menores', ['Sem mensagens entre alunos. Alunos e encarregados só podem enviar mensagens aos professores (do educando).', 'As escolas podem ler as mensagens em que os seus professores participam. Todas as mensagens têm um botão Denunciar.', 'As classificações mostram só o primeiro nome e a inicial do apelido, e só dentro da turma.']),
  ('Inteligência artificial', ['Hoje nenhum serviço de IA recebe dados dos alunos. Qualquer funcionalidade de IA futura apoiará os professores sem substituir as suas decisões, será descrita aqui antes de ser ativada e poderá ser desligada pela escola.']),
  ('Acessibilidade e idiomas', ['O Ionaura funciona com teclado e leitores de ecrã, com bom contraste e texto que se pode aumentar. A interface está disponível em inglês, português e espanhol. Se algo não funcionar para si, diga-nos e corrigimos.']),
  ('Proteção de dados e contacto', [f'Leia o <a href="/privacy.pt.html">aviso de privacidade</a>. Para um acordo de tratamento de dados, uma visão geral das permissões, um questionário de segurança, ou para comunicar um problema de segurança ou de proteção de menores, escreva para <a href="mailto:{MAIL}">{MAIL}</a>. Respondemos em dois dias letivos.'])]),
'es': dict(title='Centro de confianza · Ionaura', desc='Centro de confianza de Ionaura para colegios: seguridad, protección de datos, encargados del tratamiento, protección de menores, uso de IA y accesibilidad.', h1='Centro de confianza',
 intro='Esta página es para colegios, profesores y familias que quieren saber cómo protege Ionaura a los alumnos. Describe lo que existe hoy. Ionaura aún no tiene certificaciones formales de seguridad y no las reclama.',
 sec=[('Seguridad en vigor', ['Todas las cuentas confirman su email. Las cuentas de profesores y colegios deben usar un dominio de email del colegio y las aprueba una persona.', 'Los alumnos solo entran en una clase después de que su profesor los apruebe.', 'Seguridad a nivel de fila en todas las tablas de la base de datos: cada persona solo lee y cambia lo que su papel permite. La web solo usa la clave pública.', 'Las notas se comprueban en el servidor: las puntuaciones se limitan, el servidor decide los primeros intentos y los tipos de pregunta, y las respuestas imposiblemente rápidas se marcan como apresuradas. Los profesores ven un informe de control de respuestas.', 'Los archivos que suben los profesores son privados de la clase y se abren con enlaces de corta duración.', 'Límites de frecuencia en respuestas y emails de acceso. Copias de seguridad cifradas cada noche, guardadas 30 días.', 'Sin publicidad ni rastreo dentro de la aplicación.']),
  ('Encargados del tratamiento', ['<b>Supabase</b>: base de datos, archivos y cuentas, en Irlanda (UE).', '<b>GitHub</b> (EE. UU.): aloja el código de la web y guarda las copias de seguridad cifradas.', '<b>Brevo</b> (Francia, UE): envía los emails de la cuenta.', '<b>Google</b>: anuncios solo en las guías de repaso públicas, no personalizados. Nunca dentro de la aplicación.']),
  ('Protección de menores', ['Sin mensajes entre alumnos. Alumnos y familias solo pueden escribir a los profesores (de su hijo/a).', 'Los colegios pueden leer los mensajes en los que participan sus profesores. Todos los mensajes tienen un botón Denunciar.', 'Las clasificaciones muestran solo el nombre y la inicial del apellido, y solo dentro de la clase.']),
  ('Inteligencia artificial', ['Hoy ningún servicio de IA recibe datos de los alumnos. Cualquier función de IA futura apoyará a los profesores sin sustituir sus decisiones, se describirá aquí antes de activarse y el colegio podrá desactivarla.']),
  ('Accesibilidad e idiomas', ['Ionaura funciona con teclado y lectores de pantalla, con buen contraste y texto que se puede ampliar. La interfaz está disponible en inglés, portugués y español. Si algo no te funciona, dínoslo y lo arreglamos.']),
  ('Protección de datos y contacto', [f'Lee el <a href="/privacy.es.html">aviso de privacidad</a>. Para un contrato de encargo del tratamiento, un resumen de permisos, un cuestionario de seguridad, o para comunicar un problema de seguridad o de protección de menores, escribe a <a href="mailto:{MAIL}">{MAIL}</a>. Respondemos en dos días lectivos.'])]),
}

def build():
    for l in LANGS:
        s = S[l]
        body = f'<div class="hero"><h1>{s["h1"]}</h1><p>{s["lead"]}</p><a class="cta" href="/">{s["cta"]}</a></div>'
        body += f'<h2>{s["t1"]}</h2>{cards(s["c1"])}<h2>{s["t2"]}</h2>{cards(s["c2"])}<h2>{s["t3"]}</h2>{cards(s["c3"])}'
        body += f'<h2>{s["t4"]}</h2><p>{s["p4"]}</p><h2>{s["t5"]}</h2><p>{s["p5"]}</p><ol>' + ''.join(f'<li>{x}</li>' for x in s['steps']) + '</ol>'
        body += f'<h2>{s["t6"]}</h2><p>{s["p6"]} <a href="mailto:{MAIL}?subject=Ionaura">{MAIL}</a></p><p class="tip">{s["tip"]}</p>'
        open(fn('schools', l), 'w').write(page('schools', l, s['title'], s['desc'], body))
        a = A[l]
        body = f'<h1>{a["title"]}</h1><p>{a["p1"]}</p><p>{a["p2"]}</p><h2>{a["h"]}</h2>{ul(a["li"])}<h2>{a["hc"]}</h2><p>{a["pc"]} <a href="mailto:{MAIL}">{MAIL}</a></p>'
        open(fn('about', l), 'w').write(page('about', l, a['title'], a['desc'], body))
        for name, D in (('privacy', P), ('trust', T)):
            d = D[l]
            body = f'<h1>{d["h1"]}</h1><p class="note">Ionaura · {UI[l]["upd"]}</p><p>{d["intro"]}</p>'
            for h, items in d['sec']:
                body += f'<h2>{h}</h2>' + (f'<p>{items[0]}</p>' if len(items) == 1 else ul(items))
            body += f'<p class="note"><a href="/">{UI[l]["back"]}</a></p>'
            open(fn(name, l), 'w').write(page(name, l, d['title'], d['desc'], body))

if __name__ == '__main__':
    build()
    print('built 12 pages')
