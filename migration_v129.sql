-- v129: C9 top-up (calcium, magnesium and copper in water and steam, displacement on a spotting tile for Paper 6, zinc blocks on a ship, metal from a data table, painting a bridge, slag equation; rusting simulator RUSTSIM) (30 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c9','w1',1,'s',2500),
('c9','w2',2,'l',15000),
('c9','w3',2,'s',4000),
('c9','w4',1,'s',2500),
('c9','w5',2,'s',4000),
('c9','w6',2,'l',15000),
('c9','w7',1,'s',2500),
('c9','w8',3,'l',15000),
('c9','w9',3,'l',15000),
('c9','w10',1,'s',2500),
('c9','w11',1,'s',2500),
('c9','w12',2,'l',15000),
('c9','w13',1,'s',2500),
('c9','w14',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
