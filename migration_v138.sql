-- v138: C5 top-up (hydrogen rocket pathway set, instant cold pack data set, catalyst and the pathway diagram; energy simulator ENSIM) (1 Jan 2027)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c5','v1',1,'s',2500),
('c5','v2',1,'s',4000),
('c5','v3',1,'s',4000),
('c5','v4',2,'l',15000),
('c5','v5',1,'s',2500),
('c5','v6',1,'s',4000),
('c5','v7',1,'s',4000),
('c5','v8',1,'s',2500),
('c5','v9',2,'l',15000),
('c5','v10',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
