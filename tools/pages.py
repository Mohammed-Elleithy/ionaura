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
.cta.alt{background:#fff}.cta{display:inline-block;background:#ffd23f;color:#102a2e;font-weight:700;padding:12px 20px;border-radius:12px;text-decoration:none;margin:10px 0}
.tip{background:#fff7d6;border-left:4px solid #ffd23f;padding:8px 12px;border-radius:6px;margin:8px 0}.note{color:#567;font-size:14px}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin:10px 0 24px}.shots figure{margin:0}.shots img{width:100%;height:auto;border-radius:12px;border:1px solid #d7e3e0}.shots figcaption{font-size:14px;color:#33585c;margin-top:6px}.plan ul{margin:8px 0 0 18px;padding:0}.plan li{margin:4px 0}.roi{display:grid;grid-template-columns:1fr 1fr;gap:18px;background:#fff;border:1px solid #d7e3e0;border-radius:16px;padding:18px;margin:10px 0 24px}.roif{display:grid;gap:10px}.roil{display:grid;gap:4px;font-size:14px}.roil input{font-size:17px;padding:8px 10px;border:1px solid #b9cbc7;border-radius:10px}.roir{display:grid;gap:10px;align-content:start}.roir div{background:#eef6f3;border-radius:12px;padding:12px 14px}.roir b{display:block;font-size:28px;color:#0b2e33}.roir span{font-size:14px;color:#33585c}@media(max-width:640px){.roi{grid-template-columns:1fr}}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.card{background:#fff;border:1px solid #d6ebe2;border-radius:14px;padding:16px}.card b{display:block;font-size:19px}
footer{text-align:center;color:#567;font-size:14px;padding:30px}.hero{background:#0b2e33;color:#fff;border-radius:18px;padding:28px 24px;margin:10px 0 24px}.hero h1{color:#fff}.hero p{color:#cfe5dd;font-size:19px}
.pill{display:inline-block;background:#e7f4ee;color:#0b7a5c;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:700;margin-bottom:6px}li{margin:6px 0}"""

import os as _os
CSS += open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'pub_night.css')).read()
HEADX = '''<script>document.addEventListener('DOMContentLoaded',function(){var b=document.createElement('button');b.className='thm';b.type='button';function s(){var c=document.documentElement.classList.contains('classic');b.textContent=c?'🌙':'☀️';b.setAttribute('aria-label',c?'Switch to dark mode':'Switch to light mode');b.title=b.getAttribute('aria-label');}s();b.onclick=function(){var c=!document.documentElement.classList.contains('classic');document.documentElement.classList.toggle('classic',c);try{localStorage.setItem('ion-look',c?'classic':'aura')}catch(e){}s();};document.body.appendChild(b);});</script><script>try{if(localStorage.getItem('ion-look')==='classic')document.documentElement.classList.add('classic')}catch(e){}</script><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">'''

def fn(page, l):
    return f"{page}.html" if l == 'en' else f"{page}.{l}.html"

UI = {
 'en': {'home': 'Ionaura', 'guides': 'Revision guides', 'teachers': 'Teachers', 'students': 'Students', 'parents': 'Parents', 'schools': 'Schools', 'about': 'About', 'privacy': 'Privacy', 'trust': 'Trust centre', 'upd': 'Last updated: 17 December 2026', 'back': 'Back to Ionaura'},
 'pt': {'home': 'Ionaura', 'guides': 'Guias de revisão', 'teachers': 'Professores', 'students': 'Alunos', 'parents': 'Encarregados de educação', 'schools': 'Escolas', 'about': 'Sobre', 'privacy': 'Privacidade', 'trust': 'Centro de confiança', 'upd': 'Última atualização: 17 de dezembro de 2026', 'back': 'Voltar ao Ionaura'},
 'es': {'home': 'Ionaura', 'guides': 'Guías de repaso', 'teachers': 'Profesores', 'students': 'Alumnos', 'parents': 'Familias', 'schools': 'Colegios', 'about': 'Acerca de', 'privacy': 'Privacidad', 'trust': 'Centro de confianza', 'upd': 'Última actualización: 17 de diciembre de 2026', 'back': 'Volver a Ionaura'},
}

def page(name, l, title, desc, body):
    alts = ''.join(f'<link rel="alternate" hreflang="{HL[x]}" href="https://ionaura.app/{fn(name, x)}">' for x in LANGS)
    alts += f'<link rel="alternate" hreflang="x-default" href="https://ionaura.app/{fn(name, "en")}">'
    sw = ''.join(f'<a href="/{fn(name, x)}" class="{"on" if x == l else ""}" lang="{HL[x]}" onclick="try{{localStorage.setItem(\'ion-lang\',\'{x}\')}}catch(e){{}}">{NAME[x]}</a>' for x in LANGS)
    u = UI[l]
    foot = f'<a href="/">{u["home"]}</a> · <a href="/{fn("teachers", l)}">{u["teachers"]}</a> · <a href="/{fn("students", l)}">{u["students"]}</a> · <a href="/{fn("parents", l)}">{u["parents"]}</a> · <a href="/{fn("schools", l)}">{u["schools"]}</a> · <a href="/guides/">{u["guides"]}</a> · <a href="/{fn("about", l)}">{u["about"]}</a> · <a href="/{fn("privacy", l)}">{u["privacy"]}</a> · <a href="/{fn("trust", l)}">{u["trust"]}</a>'
    return f'''<!DOCTYPE html><html lang="{HL[l]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#050816"><meta name="description" content="{html.escape(desc)}"><link rel="canonical" href="https://ionaura.app/{fn(name, l)}">{alts}{HEADX}<style>{CSS}</style></head><body><header><a class="lo" href="/">Ion<span class="au">aura</span></a><nav class="lng" aria-label="Language">{sw}</nav></header><main>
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
 t5='Pilot programme', p5='Ionaura is free for teachers and schools during the pilot, until July 2027. After that, each teacher can keep a free class (see the plans on the Schools page), and schools that join the pilot keep a lower founding price, fixed for two years. We are looking for departments that want to help shape it.',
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
  ('Relatórios', 'Relatórios que se escrevem sozinhos', 'Relatórios do período redigidos a partir da prática, trabalhos, avaliações e das suas notas. O professor edita; o Ionaura guarda todos.'),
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
 t5='Programa piloto', p5='O Ionaura é gratuito para professores e escolas durante o piloto, até julho de 2027. Depois disso, cada professor pode manter uma turma gratuita (veja os planos na página para escolas), e as escolas que entrarem no piloto mantêm um preço de fundador mais baixo, fixo durante dois anos. Procuramos departamentos que queiram ajudar a construí-lo.',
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
 t5='Programa piloto', p5='Ionaura es gratis para profesores y colegios durante el piloto, hasta julio de 2027. Después, cada profesor puede mantener una clase gratis (mira los planes en la página para colegios), y los colegios que se unan al piloto mantienen un precio de fundador más bajo, fijo durante dos años. Buscamos departamentos que quieran ayudar a darle forma.',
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
  ('Data protection and contact', [f'Read the <a href="/privacy.html">privacy notice</a>. For a Data Processing Agreement (see the <a href="/dpa.html">template</a>), a permissions overview, a security questionnaire, or to report a security or safeguarding concern, email <a href="mailto:{MAIL}">{MAIL}</a>. We reply within two school days.'])]),
'pt': dict(title='Centro de confiança · Ionaura', desc='Centro de confiança do Ionaura para escolas: segurança, proteção de dados, subcontratantes, proteção de menores, uso de IA e acessibilidade.', h1='Centro de confiança',
 intro='Esta página é para escolas, professores e encarregados de educação que querem saber como o Ionaura protege os alunos. Descreve o que existe hoje. O Ionaura ainda não tem certificações formais de segurança e não as reivindica.',
 sec=[('Segurança em vigor', ['Todas as contas confirmam o email. As contas de professores e escolas têm de usar um domínio de email da escola e são aprovadas por uma pessoa.', 'Os alunos só entram numa turma depois de o professor os aprovar.', 'Segurança ao nível das linhas em todas as tabelas da base de dados: cada pessoa só lê e altera o que o seu papel permite. O site usa apenas a chave pública.', 'As pontuações são verificadas no servidor: as cotações são limitadas, as primeiras tentativas e os tipos de pergunta são decididos pelo servidor e as respostas impossivelmente rápidas são marcadas como apressadas. Os professores veem um relatório de verificação de respostas.', 'Os ficheiros carregados pelos professores são privados da turma e abertos com links de curta duração.', 'Limites de frequência nas respostas e nos emails de acesso. Cópias de segurança encriptadas todas as noites, guardadas 30 dias.', 'Sem publicidade e sem rastreamento dentro da aplicação.']),
  ('Subcontratantes', ['<b>Supabase</b>: base de dados, ficheiros e contas, na Irlanda (UE).', '<b>GitHub</b> (EUA): aloja o código do site e guarda as cópias de segurança encriptadas.', '<b>Brevo</b> (França, UE): envia os emails da conta.', '<b>Google</b>: anúncios só nos guias de revisão públicos, não personalizados. Nunca dentro da aplicação.']),
  ('Proteção de menores', ['Sem mensagens entre alunos. Alunos e encarregados só podem enviar mensagens aos professores (do educando).', 'As escolas podem ler as mensagens em que os seus professores participam. Todas as mensagens têm um botão Denunciar.', 'As classificações mostram só o primeiro nome e a inicial do apelido, e só dentro da turma.']),
  ('Inteligência artificial', ['Hoje nenhum serviço de IA recebe dados dos alunos. Qualquer funcionalidade de IA futura apoiará os professores sem substituir as suas decisões, será descrita aqui antes de ser ativada e poderá ser desligada pela escola.']),
  ('Acessibilidade e idiomas', ['O Ionaura funciona com teclado e leitores de ecrã, com bom contraste e texto que se pode aumentar. A interface está disponível em inglês, português e espanhol. Se algo não funcionar para si, diga-nos e corrigimos.']),
  ('Proteção de dados e contacto', [f'Leia o <a href="/privacy.pt.html">aviso de privacidade</a>. Para um acordo de tratamento de dados (veja o <a href="/dpa.pt.html">modelo</a>), uma visão geral das permissões, um questionário de segurança, ou para comunicar um problema de segurança ou de proteção de menores, escreva para <a href="mailto:{MAIL}">{MAIL}</a>. Respondemos em dois dias letivos.'])]),
'es': dict(title='Centro de confianza · Ionaura', desc='Centro de confianza de Ionaura para colegios: seguridad, protección de datos, encargados del tratamiento, protección de menores, uso de IA y accesibilidad.', h1='Centro de confianza',
 intro='Esta página es para colegios, profesores y familias que quieren saber cómo protege Ionaura a los alumnos. Describe lo que existe hoy. Ionaura aún no tiene certificaciones formales de seguridad y no las reclama.',
 sec=[('Seguridad en vigor', ['Todas las cuentas confirman su email. Las cuentas de profesores y colegios deben usar un dominio de email del colegio y las aprueba una persona.', 'Los alumnos solo entran en una clase después de que su profesor los apruebe.', 'Seguridad a nivel de fila en todas las tablas de la base de datos: cada persona solo lee y cambia lo que su papel permite. La web solo usa la clave pública.', 'Las notas se comprueban en el servidor: las puntuaciones se limitan, el servidor decide los primeros intentos y los tipos de pregunta, y las respuestas imposiblemente rápidas se marcan como apresuradas. Los profesores ven un informe de control de respuestas.', 'Los archivos que suben los profesores son privados de la clase y se abren con enlaces de corta duración.', 'Límites de frecuencia en respuestas y emails de acceso. Copias de seguridad cifradas cada noche, guardadas 30 días.', 'Sin publicidad ni rastreo dentro de la aplicación.']),
  ('Encargados del tratamiento', ['<b>Supabase</b>: base de datos, archivos y cuentas, en Irlanda (UE).', '<b>GitHub</b> (EE. UU.): aloja el código de la web y guarda las copias de seguridad cifradas.', '<b>Brevo</b> (Francia, UE): envía los emails de la cuenta.', '<b>Google</b>: anuncios solo en las guías de repaso públicas, no personalizados. Nunca dentro de la aplicación.']),
  ('Protección de menores', ['Sin mensajes entre alumnos. Alumnos y familias solo pueden escribir a los profesores (de su hijo/a).', 'Los colegios pueden leer los mensajes en los que participan sus profesores. Todos los mensajes tienen un botón Denunciar.', 'Las clasificaciones muestran solo el nombre y la inicial del apellido, y solo dentro de la clase.']),
  ('Inteligencia artificial', ['Hoy ningún servicio de IA recibe datos de los alumnos. Cualquier función de IA futura apoyará a los profesores sin sustituir sus decisiones, se describirá aquí antes de activarse y el colegio podrá desactivarla.']),
  ('Accesibilidad e idiomas', ['Ionaura funciona con teclado y lectores de pantalla, con buen contraste y texto que se puede ampliar. La interfaz está disponible en inglés, portugués y español. Si algo no te funciona, dínoslo y lo arreglamos.']),
  ('Protección de datos y contacto', [f'Lee el <a href="/privacy.es.html">aviso de privacidad</a>. Para un contrato de encargo del tratamiento (consulta el <a href="/dpa.es.html">modelo</a>), un resumen de permisos, un cuestionario de seguridad, o para comunicar un problema de seguridad o de protección de menores, escribe a <a href="mailto:{MAIL}">{MAIL}</a>. Respondemos en dos días lectivos.'])]),
}


# ---------------- ROI calculator (schools pages) ----------------
ROI = {
'en': dict(h='What could it save your school?', p='Change the numbers to match your school. These are your own estimates, not promises: start with a cautious number of hours.',
  t='Teachers using Ionaura', hrs='Hours saved per teacher per week (marking homework, mock grids, reports)', wk='Teaching weeks per year', cost='Cost of one teacher hour (€)',
  r1='hours a year given back to teaching', r2='of teacher time a year', r3='hours per teacher per year'),
'pt': dict(h='Quanto poderia poupar a sua escola?', p='Altere os números para a sua escola. São estimativas suas, não promessas: comece com um número prudente de horas.',
  t='Professores a usar o Ionaura', hrs='Horas poupadas por professor por semana (correção de trabalhos, grelhas de testes, relatórios)', wk='Semanas de aulas por ano', cost='Custo de uma hora de professor (€)',
  r1='horas por ano devolvidas ao ensino', r2='de tempo de professores por ano', r3='horas por professor por ano'),
'es': dict(h='¿Cuánto podría ahorrar tu colegio?', p='Cambia los números para tu colegio. Son tus propias estimaciones, no promesas: empieza con un número prudente de horas.',
  t='Profesores que usan Ionaura', hrs='Horas ahorradas por profesor y semana (corrección de deberes, tablas de exámenes, informes)', wk='Semanas lectivas al año', cost='Coste de una hora de profesor (€)',
  r1='horas al año devueltas a la enseñanza', r2='de tiempo de profesorado al año', r3='horas por profesor al año'),
}
def roi_html(l):
    r = ROI[l]; loc = {'en': 'en-GB', 'pt': 'pt-PT', 'es': 'es-ES'}[l]
    f = lambda i, lab, v, st: f'<label class="roil">{lab}<input type="number" id="{i}" value="{v}" min="0" step="{st}" inputmode="decimal"></label>'
    return (f'<h2 id="roi">{r["h"]}</h2><p>{r["p"]}</p><div class="roi"><div class="roif">' + f('rt', r['t'], 10, 1) + f('rh', r['hrs'], 2, 0.5) + f('rw', r['wk'], 36, 1) + f('rc', r['cost'], 25, 1) +
      f'</div><div class="roir"><div><b id="o1">720</b><span>{r["r1"]}</span></div><div><b id="o2">€18,000</b><span>{r["r2"]}</span></div><div><b id="o3">72</b><span>{r["r3"]}</span></div></div></div>'
      f'<script>(function(){{var L="{loc}",g=function(i){{return Math.max(0,parseFloat(document.getElementById(i).value)||0)}};function u(){{var h=g("rt")*g("rh")*g("rw");document.getElementById("o1").textContent=Math.round(h).toLocaleString(L);document.getElementById("o2").textContent=new Intl.NumberFormat(L,{{style:"currency",currency:"EUR",maximumFractionDigits:0}}).format(h*g("rc"));document.getElementById("o3").textContent=Math.round(g("rh")*g("rw")).toLocaleString(L);}}["rt","rh","rw","rc"].forEach(function(i){{document.getElementById(i).addEventListener("input",u)}});u();}})();</script>')

SHOTS = {'en': ('See it in action', ['Students practise with instant feedback, flashcards and worked examples', 'Teachers see what needs doing today', 'Mock marks become grades, analysis and feedback sheets', 'Schools see every class at a glance']),
 'pt': ('Veja como funciona', ['Os alunos praticam com correção imediata, cartões de memorização e exemplos resolvidos', 'Os professores veem o que há para fazer hoje', 'As notas dos simulados tornam-se classificações, análise e folhas de feedback', 'As escolas veem todas as turmas num relance']),
 'es': ('Míralo en acción', ['Los alumnos practican con corrección inmediata, tarjetas de memoria y ejemplos resueltos', 'Los profesores ven lo que hay que hacer hoy', 'Las notas de los simulacros se convierten en calificaciones, análisis y hojas de feedback', 'Los colegios ven todas las clases de un vistazo'])}
def shots_html(l):
    h, caps = SHOTS[l]
    names = ['student-practice', 'teacher-dashboard', 'assessment-grid', 'school-overview']
    return f'<h2>{h}</h2><div class="shots">' + ''.join(f'<figure><img src="/img/{n}.webp" width="900" height="570" loading="lazy" alt="{c}"><figcaption>{c}</figcaption></figure>' for n, c in zip(names, caps)) + '</div>'

PLANS = {
'en': ('Plans', 'Free for everyone during the pilot, until July 2027. Students and parents never pay. Prices for schools will be agreed with each school; nothing is charged without the school agreeing first.',
 [('Teacher', 'Free', ['1 class, up to 30 students', 'Practice, homework, marking and progress', 'One free teacher per school']),
  ('Teacher Pro', 'Paid by the teacher', ['Only when your school does not use Ionaura', 'Up to 4 classes', 'Assessments, reports and parent messages for your own classes']),
  ('Department', 'Paid by the school', ['Up to 8 classes, every teacher included', 'Parent accounts, messages and term reports', 'Co-teachers and the school library']),
  ('Whole school', 'Paid by the school', ['Unlimited classes and teachers', 'Everything, plus school view, analytics and common assessments', 'Safeguarding review and second marking'])],
 'A school package is the best value: every teacher at the school gets all features at no cost to them, parents are included, and the school signs one data protection agreement. If a school joins while teachers already pay for Teacher Pro, their unused months are refunded.'),
'pt': ('Planos', 'Gratuito para todos durante o piloto, até julho de 2027. Alunos e encarregados de educação nunca pagam. Os preços para escolas são acordados com cada escola; nada é cobrado sem o acordo prévio da escola.',
 [('Professor', 'Gratuito', ['1 turma, até 30 alunos', 'Prática, trabalhos, correção e progresso', 'Um professor gratuito por escola']),
  ('Professor Pro', 'Pago pelo professor', ['Só quando a escola não usa o Ionaura', 'Até 4 turmas', 'Avaliações, relatórios e mensagens aos pais das suas turmas']),
  ('Departamento', 'Pago pela escola', ['Até 8 turmas, todos os professores incluídos', 'Contas de pais, mensagens e relatórios de período', 'Coadjuvantes e biblioteca da escola']),
  ('Escola inteira', 'Pago pela escola', ['Turmas e professores ilimitados', 'Tudo, mais vista da escola, análises e avaliações comuns', 'Revisão de denúncias e segunda correção'])],
 'Um pacote de escola é a melhor opção: todos os professores da escola têm todas as funcionalidades sem pagar nada, os pais estão incluídos e a escola assina um único acordo de proteção de dados. Se uma escola aderir quando há professores a pagar o Professor Pro, os meses não usados são devolvidos.'),
'es': ('Planes', 'Gratis para todos durante el piloto, hasta julio de 2027. Alumnos y familias nunca pagan. Los precios para colegios se acuerdan con cada colegio; no se cobra nada sin que el colegio lo acepte antes.',
 [('Profesor', 'Gratis', ['1 clase, hasta 30 alumnos', 'Práctica, deberes, corrección y progreso', 'Un profesor gratis por colegio']),
  ('Profesor Pro', 'Lo paga el profesor', ['Solo si tu colegio no usa Ionaura', 'Hasta 4 clases', 'Evaluaciones, informes y mensajes a familias de tus clases']),
  ('Departamento', 'Lo paga el colegio', ['Hasta 8 clases, todos los profesores incluidos', 'Cuentas de familias, mensajes e informes trimestrales', 'Coprofesores y biblioteca del colegio']),
  ('Colegio completo', 'Lo paga el colegio', ['Clases y profesores ilimitados', 'Todo, más vista del colegio, análisis y evaluaciones comunes', 'Revisión de denuncias y segunda corrección'])],
 'Un paquete de colegio es la mejor opción: todos los profesores del colegio tienen todas las funciones sin pagar nada, las familias están incluidas y el colegio firma un único acuerdo de protección de datos. Si un colegio se une cuando hay profesores pagando Profesor Pro, se les devuelven los meses no usados.'),
}
def plans_html(l):
    h, lead, items, note = PLANS[l]
    cards = ''.join(f'<div class="card plan"><span class=pill>{w}</span><b>{n}</b><ul>' + ''.join(f'<li>{x}</li>' for x in li) + '</ul></div>' for n, w, li in items)
    return f'<h2 id="plans">{h}</h2><p>{lead}</p><div class="grid">{cards}</div><p class="tip">{note}</p>'

def build():
    for l in LANGS:
        s = S[l]
        body = f'<div class="hero"><h1>{s["h1"]}</h1><p>{s["lead"]}</p><a class="cta" href="/">{s["cta"]}</a></div>'
        body += shots_html(l)
        body += f'<h2>{s["t1"]}</h2>{cards(s["c1"])}<h2>{s["t2"]}</h2>{cards(s["c2"])}<h2>{s["t3"]}</h2>{cards(s["c3"])}'
        body += f'<h2>{s["t4"]}</h2><p>{s["p4"]}</p><h2>{s["t5"]}</h2><p>{s["p5"]}</p><ol>' + ''.join(f'<li>{x}</li>' for x in s['steps']) + '</ol>'
        body += roi_html(l)
        body += plans_html(l)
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

# ---------------- Audience pages: teachers, students, parents ----------------
AUD = {
'teachers': {
 'en': dict(title='Ionaura for teachers', desc='Self-marking homework, one-click materials, mock exam analysis, predicted grades, reports and safe messaging. Free during the pilot.', h1='Less marking. More teaching.', lead='Ionaura does the repetitive work so you can teach: homework that marks itself, material shared in one click, mock marks turned into grades and feedback, and report drafts ready to edit.', cta='Create a free teacher account', demo='Try the demo first', t='What you can do', c=[
  ('Share material in one click', 'Drag in slides, PDFs, worksheets, videos or links. Students see them at once; due dates go on their calendar. Any subject.'),
  ('Homework that marks itself', 'Exam-style science questions with simulators and graphs. Mixed, personalised or challenge homework in a minute; only topics you have covered.'),
  ('Mock exams in minutes', 'One marks grid: totals, grades, class averages, hardest questions, feedback sheets and a spreadsheet export.'),
  ('See who needs help', 'Suggested small groups by weak topic, missing homework, falling scores, inactivity and students ready for stretch. Shared wrong answers show class misconceptions.'),
  ('Reports and predictions', 'Term report drafts from real evidence, and predicted grades with a confidence level. You always have the final say.'),
  ('Talk safely', 'Message students and parents or post class announcements. No student-to-student chat; every message can be reported.')]),
 'pt': dict(title='Ionaura para professores', desc='Trabalhos que se corrigem sozinhos, materiais num clique, análise de simulados, notas previstas, relatórios e mensagens seguras. Gratuito durante o piloto.', h1='Menos correções. Mais ensino.', lead='O Ionaura faz o trabalho repetitivo para que possa ensinar: trabalhos que se corrigem sozinhos, materiais partilhados num clique, notas de simulados transformadas em classificações e feedback, e rascunhos de relatórios prontos a editar.', cta='Criar conta de professor grátis', demo='Experimentar primeiro a demonstração', t='O que pode fazer', c=[
  ('Partilhe materiais num clique', 'Arraste apresentações, PDF, fichas, vídeos ou links. Os alunos veem-nos logo; os prazos vão para o calendário deles. Qualquer disciplina.'),
  ('Trabalhos que se corrigem sozinhos', 'Perguntas de ciências ao estilo do exame com simuladores e gráficos. Trabalhos mistos, personalizados ou desafios num minuto; só temas já dados.'),
  ('Simulados em minutos', 'Uma grelha de notas: totais, classificações, médias da turma, perguntas mais difíceis, fichas de feedback e exportação para folha de cálculo.'),
  ('Veja quem precisa de ajuda', 'Pequenos grupos sugeridos por tema fraco, trabalhos em falta, resultados a descer, inatividade e alunos prontos para mais desafio. As respostas erradas partilhadas mostram as conceções erradas da turma.'),
  ('Relatórios e previsões', 'Rascunhos de relatórios com base em evidências reais e notas previstas com nível de confiança. A decisão final é sempre sua.'),
  ('Comunique com segurança', 'Envie mensagens a alunos e encarregados ou publique avisos para a turma. Sem conversas entre alunos; todas as mensagens podem ser denunciadas.')]),
 'es': dict(title='Ionaura para profesores', desc='Deberes que se corrigen solos, materiales en un clic, análisis de simulacros, notas previstas, informes y mensajería segura. Gratis durante el piloto.', h1='Menos corregir. Más enseñar.', lead='Ionaura hace el trabajo repetitivo para que puedas enseñar: deberes que se corrigen solos, materiales compartidos en un clic, notas de simulacros convertidas en calificaciones y comentarios, y borradores de informes listos para editar.', cta='Crear una cuenta de profesor gratis', demo='Probar antes la demo', t='Qué puedes hacer', c=[
  ('Comparte materiales en un clic', 'Arrastra presentaciones, PDF, fichas, vídeos o enlaces. Los alumnos los ven al instante; las fechas de entrega van a su calendario. Cualquier asignatura.'),
  ('Deberes que se corrigen solos', 'Preguntas de ciencias al estilo del examen con simuladores y gráficas. Deberes mixtos, personalizados o retos en un minuto; solo temas ya vistos.'),
  ('Simulacros en minutos', 'Una tabla de notas: totales, calificaciones, medias de la clase, preguntas más difíciles, fichas de comentarios y exportación a hoja de cálculo.'),
  ('Mira quién necesita ayuda', 'Grupos pequeños sugeridos por tema flojo, deberes sin entregar, notas bajando, inactividad y alumnos listos para más reto. Las respuestas incorrectas compartidas muestran los errores conceptuales de la clase.'),
  ('Informes y previsiones', 'Borradores de informes basados en evidencias reales y notas previstas con nivel de confianza. La última palabra siempre es tuya.'),
  ('Comunica con seguridad', 'Escribe a alumnos y familias o publica avisos para la clase. Sin chat entre alumnos; todos los mensajes se pueden denunciar.')])},
'students': {
 'en': dict(title='Ionaura for students', desc='Interactive IGCSE science practice with instant feedback, a revision plan, challenges, aura and house points.', h1='Practise smarter. See yourself improve.', lead='Answer exam-style questions with instant feedback, use simulators and virtual practicals, and follow a plan built from your own results. Only the topics your class has covered.', cta='Start learning', demo='Try the demo first', t='What you get', c=[
  ('Learn by doing', 'Simulators, labelling, graph plotting and 16 interactive practicals: predict, collect kit, stay safe, try the virtual lab.'),
  ('Know what to do next', 'A revision plan to your exam, a "fix my mistakes" list that brings wrong answers back, and timed exam papers.'),
  ('Aura, ranks and house points', 'Every first-try answer earns aura. House points for steady effort, holiday challenges with a class race.'),
  ('Everything in one place', 'Homework, your teacher\'s materials, your calendar and messages to your teacher.'),
  ('Safe and private', 'Classmates only see your first name and initial on the leaderboard. No chat between students.'),
  ('In your language', 'The site works in English, Portuguese and Spanish. Questions stay in English, like the exam.')]),
 'pt': dict(title='Ionaura para alunos', desc='Prática interativa de ciências IGCSE com feedback imediato, plano de revisão, desafios, aura e pontos de casa.', h1='Pratique melhor. Veja-se a melhorar.', lead='Responda a perguntas ao estilo do exame com feedback imediato, use simuladores e práticas virtuais e siga um plano feito a partir dos seus resultados. Só os temas que a sua turma já deu.', cta='Começar a aprender', demo='Experimentar primeiro a demonstração', t='O que encontra', c=[
  ('Aprender fazendo', 'Simuladores, legendagem, gráficos e 16 práticas interativas: previsão, material, segurança e laboratório virtual.'),
  ('Saber o que fazer a seguir', 'Um plano de revisão até ao exame, uma lista para corrigir erros que traz de volta as respostas erradas, e provas com tempo.'),
  ('Aura, níveis e pontos de casa', 'Cada resposta à primeira dá aura. Pontos de casa pelo esforço regular, desafios de férias com corrida da turma.'),
  ('Tudo num só lugar', 'Trabalhos de casa, materiais do professor, o seu calendário e mensagens para o professor.'),
  ('Seguro e privado', 'Os colegas só veem o seu primeiro nome e inicial na classificação. Sem conversas entre alunos.'),
  ('Na sua língua', 'O site funciona em inglês, português e espanhol. As perguntas ficam em inglês, como no exame.')]),
 'es': dict(title='Ionaura para alumnos', desc='Práctica interactiva de ciencias IGCSE con respuesta inmediata, plan de repaso, retos, aura y puntos de casa.', h1='Practica mejor. Mírate mejorar.', lead='Responde preguntas al estilo del examen con respuesta inmediata, usa simuladores y prácticas virtuales y sigue un plan hecho con tus resultados. Solo los temas que tu clase ya ha visto.', cta='Empezar a aprender', demo='Probar antes la demo', t='Qué tienes', c=[
  ('Aprender haciendo', 'Simuladores, etiquetado, gráficas y 16 prácticas interactivas: predice, reúne el material, seguridad, prueba el laboratorio virtual.'),
  ('Saber qué hacer después', 'Un plan de repaso hasta tu examen, una lista para corregir errores que te devuelve las respuestas falladas, y exámenes con tiempo.'),
  ('Aura, rangos y puntos de casa', 'Cada respuesta al primer intento da aura. Puntos de casa por el esfuerzo constante, retos de vacaciones con carrera de la clase.'),
  ('Todo en un solo lugar', 'Deberes, materiales de tu profesor, tu calendario y mensajes a tu profesor.'),
  ('Seguro y privado', 'Tus compañeros solo ven tu nombre e inicial en la clasificación. Sin chat entre alumnos.'),
  ('En tu idioma', 'La web funciona en inglés, portugués y español. Las preguntas siguen en inglés, como en el examen.')])},
'parents': {
 'en': dict(title='Ionaura for parents', desc='Follow your child\'s homework, progress and results, read a plain-language summary, and message their teachers.', h1='Know how your child is doing.', lead='Link to your child with a code from their Ionaura account. See homework, progress and test results in plain language, and message their teachers when you need to.', cta='Create a parent account', demo='See the parent demo', t='What you can see', c=[
  ('Homework at a glance', 'What is set, what is handed in, what is late, and the score.'),
  ('Progress in plain language', 'A short summary of what your child is doing well and what they are finding hard, with what would help.'),
  ('Results and challenges', 'Test results once the teacher releases them, house points and challenge progress.'),
  ('Message the teachers', 'Write to your child\'s teachers and read class announcements.'),
  ('Your child\'s privacy', 'You do not see your child\'s messages or teachers\' private notes.'),
  ('How to start', 'Your child opens My progress → Link a parent and gives you the code. You create a parent account and type it in.')]),
 'pt': dict(title='Ionaura para encarregados de educação', desc='Acompanhe os trabalhos, o progresso e os resultados do seu educando, leia um resumo simples e envie mensagens aos professores.', h1='Saiba como o seu educando está.', lead='Ligue-se ao seu educando com um código da conta Ionaura dele. Veja trabalhos, progresso e resultados em linguagem simples e envie mensagens aos professores quando precisar.', cta='Criar conta de encarregado de educação', demo='Ver a demonstração para encarregados', t='O que pode ver', c=[
  ('Trabalhos num relance', 'O que foi marcado, o que foi entregue, o que está atrasado e a pontuação.'),
  ('Progresso em linguagem simples', 'Um resumo curto do que o seu educando faz bem e do que tem mais dificuldade, com o que ajudaria.'),
  ('Resultados e desafios', 'Resultados dos testes quando o professor os divulga, pontos de casa e progresso nos desafios.'),
  ('Mensagens aos professores', 'Escreva aos professores do seu educando e leia os avisos da turma.'),
  ('A privacidade do seu educando', 'Não vê as mensagens do educando nem os apontamentos privados dos professores.'),
  ('Como começar', 'O seu educando abre O meu progresso → Ligar um encarregado de educação e dá-lhe o código. Cria uma conta de encarregado e escreve-o.')]),
 'es': dict(title='Ionaura para familias', desc='Sigue los deberes, el progreso y las notas de tu hijo/a, lee un resumen sencillo y escribe a sus profesores.', h1='Sabe cómo le va a tu hijo/a.', lead='Vincúlate a tu hijo/a con un código de su cuenta de Ionaura. Ve deberes, progreso y notas en lenguaje sencillo, y escribe a sus profesores cuando lo necesites.', cta='Crear una cuenta de familia', demo='Ver la demo para familias', t='Qué puedes ver', c=[
  ('Deberes de un vistazo', 'Qué se ha puesto, qué se ha entregado, qué va con retraso y la nota.'),
  ('Progreso en lenguaje sencillo', 'Un resumen corto de lo que a tu hijo/a se le da bien y lo que le cuesta, con lo que le ayudaría.'),
  ('Notas y retos', 'Notas de exámenes cuando el profesor las publica, puntos de casa y progreso en los retos.'),
  ('Escribe a los profesores', 'Escribe a los profesores de tu hijo/a y lee los avisos de la clase.'),
  ('La privacidad de tu hijo/a', 'No ves los mensajes de tu hijo/a ni las notas privadas de los profesores.'),
  ('Cómo empezar', 'Tu hijo/a abre Mi progreso → Vincular a tu familia y te da el código. Creas una cuenta de familia y lo escribes.')])},
}

def build_aud():
    for name, langs in AUD.items():
        for l in LANGS:
            d = langs[l]
            body = f'<div class="hero"><h1>{d["h1"]}</h1><p>{d["lead"]}</p><a class="cta" href="/">{d["cta"]}</a> <a class="cta alt" href="/demo/">▶ {d["demo"]}</a></div><h2>{d["t"]}</h2>{cards([("", h, t) for h, t in d["c"]])}'
            open(fn(name, l), 'w').write(page(name, l, d['title'], d['desc'], body))

build_aud()
print('built audience pages')

# ---------------- Data Processing Agreement template ----------------
DPA = {
'en': dict(title='Data Processing Agreement (template) · Ionaura', desc='Template data processing agreement between a school (controller) and Ionaura (processor) under Article 28 GDPR.', h1='Data Processing Agreement (template)',
 note='This is a template to help schools. It is not legal advice: the school and Ionaura should review it with their own advisers before signing. Fill in the parts in [square brackets].',
 sec=[('1. Parties', ['<b>Controller:</b> [School name, address, registration number], represented by [name, role] ("the School").', '<b>Processor:</b> Mohammed Elleithy, trading as Ionaura, [address], contact moellaithy96@gmail.com ("Ionaura").']),
  ('2. Subject and duration', ['Ionaura processes personal data on behalf of the School to provide the Ionaura learning platform (practice, homework, assessment, reporting, messaging and parent access) for as long as the School uses the service, plus the retention periods in section 9.']),
  ('3. Data subjects and personal data', ['<b>Data subjects:</b> students, teachers and other staff, and parents or guardians who use Ionaura at the School.', '<b>Personal data:</b> names, email addresses, class membership, answers, marks, homework, assessment results, teacher notes and reports, calendar items, messages, account and log data. No special-category data is required; the School should not enter it.']),
  ('4. Instructions', ['Ionaura processes personal data only on documented instructions from the School, which are this agreement and the School\'s use of the platform\'s settings. Ionaura tells the School if it believes an instruction breaks data protection law.']),
  ('5. Confidentiality and security', ['Everyone at Ionaura with access to personal data is bound by confidentiality.', 'Ionaura applies the technical and organisational measures described in the <a href="/trust.html">trust centre</a>, including: verified accounts, role-based access enforced in the database, encryption in transit, private file storage, server-side checks, rate limits, encrypted nightly backups kept for 30 days and restore-tested, and an activity log of staff actions.']),
  ('6. Sub-processors', ['The School authorises these sub-processors: Supabase (database, storage and logins; EU, Ireland), GitHub (website hosting and encrypted backups; USA), Brevo (account emails; EU, France).', 'Ionaura gives the School at least 30 days\' notice of any new sub-processor, so the School can object. Transfers outside the EU rely on the EU–US Data Privacy Framework or Standard Contractual Clauses, and backups are encrypted before they leave the EU.']),
  ('7. Data subjects\' rights', ['Ionaura helps the School answer requests to access, correct, export or delete data. Every user can download their own data from "My account".']),
  ('8. Personal data breaches', ['Ionaura notifies the School without undue delay, and in any case within 48 hours of becoming aware of a personal data breach, with the information the School needs to meet its own obligations.']),
  ('9. End of service', ['When the School stops using Ionaura, Ionaura deletes or returns the School\'s personal data within 30 days, at the School\'s choice, and deletes backups as they expire (within 30 days).']),
  ('10. Audits and information', ['Ionaura makes available the information needed to show compliance with Article 28 GDPR and answers the School\'s reasonable security questionnaires.']),
  ('11. Signatures', ['For the School: ____________________ Name, role, date', 'For Ionaura: ____________________ Mohammed Elleithy, date'])]),
'pt': dict(title='Acordo de Tratamento de Dados (modelo) · Ionaura', desc='Modelo de acordo de tratamento de dados entre uma escola (responsável) e o Ionaura (subcontratante) nos termos do artigo 28.º do RGPD.', h1='Acordo de Tratamento de Dados (modelo)',
 note='Este é um modelo para ajudar as escolas. Não é aconselhamento jurídico: a escola e o Ionaura devem revê-lo com os seus consultores antes de o assinar. Preencha as partes entre [parênteses retos].',
 sec=[('1. Partes', ['<b>Responsável pelo tratamento:</b> [Nome da escola, morada, NIPC], representada por [nome, cargo] («a Escola»).', '<b>Subcontratante:</b> Mohammed Elleithy, com a designação comercial Ionaura, [morada], contacto moellaithy96@gmail.com («o Ionaura»).']),
  ('2. Objeto e duração', ['O Ionaura trata dados pessoais por conta da Escola para disponibilizar a plataforma Ionaura (prática, trabalhos de casa, avaliação, relatórios, mensagens e acesso de encarregados de educação) enquanto a Escola usar o serviço, mais os prazos de conservação da secção 9.']),
  ('3. Titulares e dados pessoais', ['<b>Titulares:</b> alunos, professores e outro pessoal, e encarregados de educação que usam o Ionaura na Escola.', '<b>Dados pessoais:</b> nomes, emails, turma, respostas, notas, trabalhos de casa, resultados de avaliações, apontamentos e relatórios dos professores, itens do calendário, mensagens, dados de conta e registos. Não são necessários dados de categorias especiais; a Escola não os deve introduzir.']),
  ('4. Instruções', ['O Ionaura trata dados pessoais apenas segundo instruções documentadas da Escola, que são este acordo e o uso que a Escola faz das definições da plataforma. O Ionaura informa a Escola se considerar que uma instrução viola a legislação de proteção de dados.']),
  ('5. Confidencialidade e segurança', ['Todas as pessoas do Ionaura com acesso a dados pessoais estão obrigadas a confidencialidade.', 'O Ionaura aplica as medidas técnicas e organizativas descritas no <a href="/trust.pt.html">centro de confiança</a>, incluindo: contas verificadas, acesso por papel imposto na base de dados, encriptação em trânsito, armazenamento privado de ficheiros, verificações no servidor, limites de frequência, cópias de segurança encriptadas todas as noites, guardadas 30 dias e testadas, e registo das ações dos professores.']),
  ('6. Subcontratantes ulteriores', ['A Escola autoriza estes subcontratantes: Supabase (base de dados, ficheiros e contas; UE, Irlanda), GitHub (alojamento do site e cópias de segurança encriptadas; EUA), Brevo (emails de conta; UE, França).', 'O Ionaura avisa a Escola com pelo menos 30 dias de antecedência sobre qualquer novo subcontratante, para que a Escola se possa opor. As transferências para fora da UE baseiam-se no Quadro de Privacidade de Dados UE–EUA ou em Cláusulas Contratuais-Tipo, e as cópias de segurança são encriptadas antes de saírem da UE.']),
  ('7. Direitos dos titulares', ['O Ionaura ajuda a Escola a responder a pedidos de acesso, retificação, portabilidade ou apagamento. Cada utilizador pode descarregar os seus dados em «A minha conta».']),
  ('8. Violações de dados pessoais', ['O Ionaura notifica a Escola sem demora injustificada e, em qualquer caso, no prazo de 48 horas após ter conhecimento de uma violação de dados pessoais, com a informação de que a Escola precisa para cumprir as suas obrigações.']),
  ('9. Fim do serviço', ['Quando a Escola deixar de usar o Ionaura, o Ionaura apaga ou devolve os dados pessoais da Escola no prazo de 30 dias, à escolha da Escola, e apaga as cópias de segurança à medida que expiram (em 30 dias).']),
  ('10. Auditorias e informação', ['O Ionaura disponibiliza a informação necessária para demonstrar o cumprimento do artigo 28.º do RGPD e responde a questionários de segurança razoáveis da Escola.']),
  ('11. Assinaturas', ['Pela Escola: ____________________ Nome, cargo, data', 'Pelo Ionaura: ____________________ Mohammed Elleithy, data'])]),
'es': dict(title='Contrato de Encargo del Tratamiento (modelo) · Ionaura', desc='Modelo de contrato de encargo del tratamiento entre un colegio (responsable) e Ionaura (encargado) según el artículo 28 del RGPD.', h1='Contrato de Encargo del Tratamiento (modelo)',
 note='Este es un modelo para ayudar a los colegios. No es asesoramiento jurídico: el colegio e Ionaura deben revisarlo con sus asesores antes de firmarlo. Rellena las partes entre [corchetes].',
 sec=[('1. Partes', ['<b>Responsable del tratamiento:</b> [Nombre del colegio, dirección, CIF], representado por [nombre, cargo] («el Colegio»).', '<b>Encargado del tratamiento:</b> Mohammed Elleithy, con el nombre comercial Ionaura, [dirección], contacto moellaithy96@gmail.com («Ionaura»).']),
  ('2. Objeto y duración', ['Ionaura trata datos personales por cuenta del Colegio para prestar la plataforma Ionaura (práctica, deberes, evaluación, informes, mensajería y acceso de familias) mientras el Colegio use el servicio, más los plazos de conservación de la sección 9.']),
  ('3. Interesados y datos personales', ['<b>Interesados:</b> alumnos, profesores y otro personal, y familias o tutores que usan Ionaura en el Colegio.', '<b>Datos personales:</b> nombres, emails, clase, respuestas, notas, deberes, resultados de evaluaciones, apuntes e informes de los profesores, elementos del calendario, mensajes, datos de cuenta y registros. No se necesitan datos de categorías especiales; el Colegio no debe introducirlos.']),
  ('4. Instrucciones', ['Ionaura trata datos personales solo siguiendo instrucciones documentadas del Colegio, que son este contrato y el uso que el Colegio hace de los ajustes de la plataforma. Ionaura avisa al Colegio si cree que una instrucción infringe la normativa de protección de datos.']),
  ('5. Confidencialidad y seguridad', ['Todas las personas de Ionaura con acceso a datos personales están obligadas a confidencialidad.', 'Ionaura aplica las medidas técnicas y organizativas descritas en el <a href="/trust.es.html">centro de confianza</a>, entre ellas: cuentas verificadas, acceso por rol impuesto en la base de datos, cifrado en tránsito, almacenamiento privado de archivos, comprobaciones en el servidor, límites de frecuencia, copias de seguridad cifradas cada noche, guardadas 30 días y probadas, y registro de las acciones del profesorado.']),
  ('6. Subencargados', ['El Colegio autoriza a estos subencargados: Supabase (base de datos, archivos y cuentas; UE, Irlanda), GitHub (alojamiento de la web y copias de seguridad cifradas; EE. UU.), Brevo (emails de cuenta; UE, Francia).', 'Ionaura avisa al Colegio con al menos 30 días de antelación de cualquier subencargado nuevo, para que el Colegio pueda oponerse. Las transferencias fuera de la UE se basan en el Marco de Privacidad de Datos UE–EE. UU. o en Cláusulas Contractuales Tipo, y las copias de seguridad se cifran antes de salir de la UE.']),
  ('7. Derechos de los interesados', ['Ionaura ayuda al Colegio a responder solicitudes de acceso, rectificación, portabilidad o supresión. Cada usuario puede descargar sus datos en «Mi cuenta».']),
  ('8. Violaciones de seguridad', ['Ionaura notifica al Colegio sin dilación indebida y, en todo caso, en un plazo de 48 horas desde que tenga conocimiento de una violación de datos personales, con la información que el Colegio necesite para cumplir sus obligaciones.']),
  ('9. Fin del servicio', ['Cuando el Colegio deje de usar Ionaura, Ionaura suprime o devuelve los datos personales del Colegio en un plazo de 30 días, a elección del Colegio, y suprime las copias de seguridad a medida que caducan (en 30 días).']),
  ('10. Auditorías e información', ['Ionaura pone a disposición la información necesaria para demostrar el cumplimiento del artículo 28 del RGPD y responde a cuestionarios de seguridad razonables del Colegio.']),
  ('11. Firmas', ['Por el Colegio: ____________________ Nombre, cargo, fecha', 'Por Ionaura: ____________________ Mohammed Elleithy, fecha'])]),
}

def build_dpa():
    for l in LANGS:
        d = DPA[l]
        body = f'<h1>{d["h1"]}</h1><p class="tip">{d["note"]}</p>'
        for h, items in d['sec']:
            body += f'<h2>{h}</h2>' + ''.join(f'<p>{x}</p>' for x in items)
        body += f'<p class="note"><a href="/">{UI[l]["back"]}</a></p>'
        open(fn('dpa', l), 'w').write(page('dpa', l, d['title'], d['desc'], body))

build_dpa()
print('built dpa')
