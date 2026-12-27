-- v115: C1 top-up (tyre set, wax cooling set, litmus diffusion set, gas in a cylinder simulator, heating curve regions) (27 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c1','v1',1,'s',2500),
('c1','v2',2,'l',15000),
('c1','v4',1,'s',4000),
('c1','v5',2,'s',4000),
('c1','v6',1,'s',4000),
('c1','v7',1,'s',2500),
('c1','v8',2,'l',15000),
('c1','v9',1,'s',2500),
('c1','v10',1,'s',2500),
('c1','v12',6,'s',3000),
('c1','v13',5,'s',4000),
('c1','v14',5,'s',4000),
('c1','v15',1,'s',2500),
('c1','v16',1,'s',2500),
('c1','v17',1,'s',2500),
('c1','v18',1,'s',2500),
('c1','v19',2,'s',4000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
