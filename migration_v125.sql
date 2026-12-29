-- v125: B10 top-up (drawing-pin reflex set and simulator, reaction time with music for Paper 6, glucagon during a long run, role of the nervous system, sensory neurone in the skin, vasoconstriction) (29 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b10','w1',1,'s',2500),
('b10','w2',4,'s',4000),
('b10','w3',3,'l',15000),
('b10','w4',2,'s',4000),
('b10','w5',1,'s',2500),
('b10','w6',1,'s',2500),
('b10','w7',2,'s',4000),
('b10','w8',1,'s',2500),
('b10','w9',2,'l',15000),
('b10','w10',1,'s',2500),
('b10','w11',1,'s',2500),
('b10','w12',3,'l',15000),
('b10','w13',1,'s',2500),
('b10','w14',1,'s',2500),
('b10','w15',1,'s',2500),
('b10','w16',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
