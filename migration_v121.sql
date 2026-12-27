-- v121: P7 top-up (rod on rails set, compasses round a solenoid, what induces an e.m.f., coil position and the e.m.f. graph, how a transformer works) (27 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('p7','e1',1,'s',2500),
('p7','e2',5,'s',3000),
('p7','e3',2,'l',15000),
('p7','e4',1,'s',2500),
('p7','e5',1,'s',2500),
('p7','e6',1,'s',2500),
('p7','e7',3,'l',15000),
('p7','e8',7,'s',4000),
('p7','e9',1,'s',2500),
('p7','e10',1,'s',2500),
('p7','e11',2,'s',4000),
('p7','e12',1,'s',2500),
('p7','e13',3,'l',15000),
('p7','e14',1,'s',2500),
('p7','e15',2,'s',4000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
