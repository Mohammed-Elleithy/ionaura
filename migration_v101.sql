-- v101: B14 top-up (pond food web, leaf bags, Extra pyramid) and the 14th multiple-choice question for B4 and B6 (25 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b4','f11',1,'s',2500),
('b6','d15',1,'s',2500),
('b14','t1',1,'s',2500),
('b14','t2',1,'s',2500),
('b14','t3',2,'s',4000),
('b14','t4',2,'l',15000),
('b14','t5',2,'l',15000),
('b14','t6',2,'s',4000),
('b14','t7',2,'s',4000),
('b14','t8',1,'s',2500),
('b14','t9',2,'l',15000),
('b14','t10',1,'s',2500),
('b14','t11',1,'s',2500),
('b14','t12',1,'s',2500),
('b14','t13',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
