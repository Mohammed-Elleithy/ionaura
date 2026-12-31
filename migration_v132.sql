-- v132: C12 top-up (titration set, food colourings chromatogram set, hydrogen and ammonia tests, carbon dioxide and the lighted splint, too much sodium hydroxide, boiling point and purity; chromatography simulator CHROMSIM) (31 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c12','w1',1,'s',2500),
('c12','w2',2,'s',4000),
('c12','w3',1,'s',2500),
('c12','w4',2,'l',15000),
('c12','w5',2,'s',4000),
('c12','w6',1,'s',2500),
('c12','w7',2,'s',4000),
('c12','w8',1,'s',2500),
('c12','w9',1,'s',2500),
('c12','w10',1,'s',2500),
('c12','w11',1,'s',2500),
('c12','w12',3,'l',15000),
('c12','w13',1,'s',2500),
('c12','w14',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
