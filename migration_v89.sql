-- v89: questions added after a full read of B2, B3, B5-B9
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b2','r1',1,'s',2500),
('b2','r2',1,'s',2500),
('b5','v1',1,'s',2500),
('b5','v2',1,'s',2500),
('b5','v3',2,'l',15000),
('b7','u1',2,'s',4000),
('b7','u2',2,'l',15000),
('b7','u3',3,'s',4000),
('b7','u4',1,'s',2500),
('b7','u5',2,'s',4000),
('b7','u6',1,'s',2500),
('b7','u7',1,'s',2500),
('b7','u8',1,'s',2500),
('b8','s1',1,'s',2500),
('b8','s2',3,'l',15000),
('b8','s3',1,'s',2500),
('b9','s1',2,'s',4000),
('b9','s2',1,'s',2500),
('b9','s3',2,'s',4000),
('b9','s4',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
