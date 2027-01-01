-- v135: B4 top-up (enzyme and substrate shapes set, three enzymes and pH set, amylase on a spotting tile set, warming and collisions; collision simulator COLLSIM) (1 Jan 2027)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b4','n1',1,'s',2500),
('b4','n2',1,'s',2500),
('b4','n3',2,'l',15000),
('b4','n4',1,'s',2500),
('b4','n5',2,'s',4000),
('b4','n6',1,'s',2500),
('b4','n7',3,'s',4000),
('b4','n8',1,'s',2500),
('b4','n9',1,'s',4000),
('b4','n10',1,'s',4000),
('b4','n11',1,'s',2500),
('b4','n12',2,'l',15000),
('b4','n13',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
