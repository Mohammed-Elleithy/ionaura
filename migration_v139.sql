-- v139: B8 top-up (a cut in the skin set, hand washing and agar plates data set, nose hairs, boiling water, hand-washing simulator HWSIM) (2 Jan 2027)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b8','w1',1,'s',2500),
('b8','w2',3,'s',4000),
('b8','w3',3,'l',15000),
('b8','w4',1,'s',2500),
('b8','w5',1,'s',4000),
('b8','w6',2,'s',4000),
('b8','w7',2,'l',15000),
('b8','w8',3,'l',15000),
('b8','w9',1,'s',2500),
('b8','w10',1,'s',2500),
('b8','w11',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
