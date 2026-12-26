-- v112: C10 top-up (engine, flue gas desulfurisation, acid rain data, greenhouse effect in four steps, catalytic converter simulator, Extra river water) (26 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c10','k1',1,'s',2500),
('c10','k2',1,'s',2500),
('c10','k3',1,'s',2500),
('c10','k4',1,'s',2500),
('c10','k5',2,'s',4000),
('c10','k6',1,'s',2500),
('c10','k7',2,'l',15000),
('c10','k8',1,'s',6000),
('c10','k9',2,'s',4000),
('c10','k10',3,'l',15000),
('c10','k11',1,'s',2500),
('c10','k12',1,'s',2500),
('c10','k13',4,'s',4000),
('c10','k14',1,'s',2500),
('c10','k15',1,'s',2500),
('c10','k16',4,'s',4000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
