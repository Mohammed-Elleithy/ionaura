-- v124: P6 top-up (series and parallel set, kitchen circuit and trip switch set, measuring branch currents, motor and variable resistor, trip switch simulator) (28 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('p6','w14',1,'s',2500),
('p6','w1',2,'s',4000),
('p6','w2',1,'s',4000),
('p6','w3',1,'s',4000),
('p6','w4',2,'s',4000),
('p6','w5',2,'s',4000),
('p6','w11',1,'s',2500),
('p6','w12',1,'s',4000),
('p6','w13',2,'l',15000),
('p6','w6',1,'s',2500),
('p6','w7',2,'s',4000),
('p6','w8',1,'s',4000),
('p6','w9',1,'s',2500),
('p6','w10',3,'l',15000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
