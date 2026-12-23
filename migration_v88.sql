-- v88: question bank rows for questions added after the page-by-page textbook check
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b15','r1',1,'s',2500),
('b15','r2',1,'s',2500),
('b15','r3',1,'s',2500),
('b10','r1',1,'s',2500),
('b11','r1',1,'s',2500),
('b11','r2',1,'s',2500),
('b8','r1',1,'s',2500),
('b13','r1',1,'s',2500),
('c4','r1',1,'s',2500),
('c8','r1',1,'s',2500),
('c10','r1',1,'s',2500),
('c12','r6',1,'s',2500),
('p7','r1',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
