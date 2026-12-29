-- v127: P9 top-up (gravity on and off set, orbital speed graph set for Paper 6, minor planets and moons, light-year in metres, mass of the Sun, protostar to stable star, elements from a supernova, history of the Universe; simulator ORBSIM) (29 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('p9','z1',1,'s',2500),
('p9','z2',1,'s',2500),
('p9','z3',1,'s',4000),
('p9','z4',2,'l',15000),
('p9','z5',3,'s',4000),
('p9','z6',1,'s',2500),
('p9','z7',8,'s',4000),
('p9','z8',1,'s',2500),
('p9','z9',2,'s',4000),
('p9','z10',1,'s',2500),
('p9','z11',1,'s',2500),
('p9','z12',3,'l',15000),
('p9','z13',2,'s',4000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
