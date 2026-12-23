-- v93: questions added after the textbook check of P1 and P2
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('p1','y1',1,'s',2500),
('p1','y2',3,'s',4000),
('p1','y3',1,'s',2500),
('p1','y4',1,'s',2500),
('p1','y5',1,'s',2500),
('p1','y6',3,'s',4000),
('p1','y7',2,'s',4000),
('p1','y8',2,'s',4000),
('p1','y9',1,'s',2500),
('p2','y1',2,'s',4000),
('p2','y2',2,'s',4000),
('p2','y3',2,'l',15000),
('p2','y4',2,'s',4000),
('p2','y5',1,'s',2500),
('p2','y6',3,'s',4000),
('p2','y7',3,'s',4000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
