-- v91: questions added after a full read of C1-C6
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c1','u1',1,'s',2500),
('c1','u2',1,'s',2500),
('c1','u3',1,'s',2500),
('c1','u4',3,'l',15000),
('c2','u1',1,'s',2500),
('c2','u2',1,'s',2500),
('c2','u3',1,'s',2500),
('c3','u1',1,'s',2500),
('c3','u2',1,'s',2500),
('c3','u3',1,'s',2500),
('c3','u4',3,'s',4000),
('c4','u1',3,'s',4000),
('c4','u2',2,'s',4000),
('c4','u3',1,'s',2500),
('c5','u1',1,'s',2500),
('c6','u1',1,'s',2500),
('c6','u2',1,'s',2500),
('c6','u3',2,'l',15000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
