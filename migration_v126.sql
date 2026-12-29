-- v126: C4 top-up (molten lead(II) bromide set, copper plating data set for Paper 6, charge transfer, cathode half-equations, observations at the anode, fuel cell data; simulator CUSIM) (29 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c4','w1',1,'s',2500),
('c4','w2',1,'s',2500),
('c4','w3',3,'l',15000),
('c4','w4',2,'l',15000),
('c4','w5',2,'s',4000),
('c4','w6',1,'s',2500),
('c4','w7',1,'s',4000),
('c4','w8',2,'l',15000),
('c4','w9',1,'s',2500),
('c4','w10',4,'s',4000),
('c4','w11',6,'s',4000),
('c4','w12',6,'s',3000),
('c4','w13',4,'s',4000),
('c4','w14',1,'s',2500),
('c4','w15',1,'s',2500),
('c4','w16',2,'l',15000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
