-- v128: B13 top-up (leaf lengths for Paper 6, resistant bacteria in a hospital, breeding short wheat, chart for tongue rolling, genetic variation; breeding simulator BREEDSIM) (30 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b13','w1',1,'s',4000),
('b13','w2',1,'s',2500),
('b13','w3',1,'s',2500),
('b13','w4',2,'l',15000),
('b13','w5',1,'s',2500),
('b13','w6',1,'s',2500),
('b13','w7',4,'l',15000),
('b13','w8',2,'s',4000),
('b13','w9',1,'s',2500),
('b13','w10',3,'l',15000),
('b13','w11',2,'s',4000),
('b13','w12',1,'s',2500),
('b13','w13',1,'s',2500),
('b13','w14',1,'s',2500),
('b13','w15',1,'s',2500),
('b13','w16',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
