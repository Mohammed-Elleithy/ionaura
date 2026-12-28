-- v123: C11 top-up (addition reactions set, lab cracking set, cracking ethane, burning ethanol set, uses of ethanol, poly(propene), nylon, down the column, alkanes as fuels) (28 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c11','k1',1,'s',2500),
('c11','k2',3,'s',4000),
('c11','k3',1,'s',2500),
('c11','k4',3,'l',15000),
('c11','k5',1,'s',2500),
('c11','k6',2,'l',15000),
('c11','k7',1,'s',4000),
('c11','k8',1,'s',2500),
('c11','k9',1,'s',2500),
('c11','k10',1,'s',2500),
('c11','k11',1,'s',2500),
('c11','k12',2,'l',15000),
('c11','k13',6,'s',4000),
('c11','k14',1,'s',2500),
('c11','k15',3,'l',15000),
('c11','k16',1,'s',2500),
('c11','k17',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
