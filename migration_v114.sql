-- v114: B12 top-up (karyotype, alleles on a chromosome pair, life cycle with chromosome numbers, meiosis in plants, family tree set, seedling data set, family simulator) (27 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b12','g1',1,'s',2500),
('b12','g2',1,'s',4000),
('b12','g3',2,'l',15000),
('b12','g4',1,'s',2500),
('b12','g5',1,'s',2500),
('b12','g6',3,'s',4000),
('b12','g7',1,'s',2500),
('b12','g8',1,'s',4000),
('b12','g13',1,'s',2500),
('b12','g14',2,'s',4000),
('b12','g15',1,'s',2500),
('b12','g16',1,'s',2500),
('b12','g17',2,'l',15000),
('b12','g18',1,'s',2500),
('b12','g9',1,'s',2500),
('b12','g10',1,'s',2500),
('b12','g11',2,'s',4000),
('b12','g12',3,'l',15000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
