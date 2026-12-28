-- v122: B9 top-up (alveoli and capillaries set, ventilation, limewater timing set, brain and carbon dioxide, balanced equation, sprint, oxygen uptake graph set) (28 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b9','v1',3,'s',4000),
('b9','v2',1,'s',2500),
('b9','v3',3,'l',15000),
('b9','v4',3,'l',15000),
('b9','v5',1,'s',2500),
('b9','v6',1,'s',2500),
('b9','v7',1,'s',4000),
('b9','v8',1,'s',6000),
('b9','v9',1,'s',2500),
('b9','v11',1,'s',2500),
('b9','v12',2,'s',4000),
('b9','v13',1,'s',2500),
('b9','v14',1,'s',2500),
('b9','v15',1,'s',2500),
('b9','v16',1,'s',4000),
('b9','v17',1,'s',4000),
('b9','v18',3,'l',15000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
