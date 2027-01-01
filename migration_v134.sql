-- v134: C8 top-up (Period 3 set with ion charges, iron(II) and iron(III) set, Group I metals timed on water set; ion simulator IONSIM) (1 Jan 2027)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('c8','w1',1,'s',2500),
('c8','w2',5,'s',4000),
('c8','w3',1,'s',2500),
('c8','w4',3,'l',15000),
('c8','w5',1,'s',2500),
('c8','w6',1,'s',2500),
('c8','w7',1,'s',2500),
('c8','w8',1,'s',4000),
('c8','w9',1,'s',2500),
('c8','w10',2,'l',15000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
