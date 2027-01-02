-- v140: C6 top-up (burning candle set, magnesium and acid with a gas syringe, collision theory and temperature; rate simulator RATESIM) (2 Jan 2027)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c6','w1',1,'s',2500),
('c6','w2',6,'s',4000),
('c6','w3',2,'l',15000),
('c6','w4',1,'s',2500),
('c6','w5',1,'s',4000),
('c6','w6',1,'s',4000),
('c6','w7',1,'s',2500),
('c6','w8',1,'s',2500),
('c6','w9',1,'s',2500),
('c6','w10',3,'l',15000),
('c6','w11',1,'s',2500),
('c6','w12',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
