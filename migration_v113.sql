-- v113: P8 top-up (sterilising and food irradiation, radiotherapy, thorium decay chain, time-distance-shielding, half-life from a table, background count, decay simulator) (27 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('p8','n1',1,'s',2500),
('p8','n2',2,'l',15000),
('p8','n3',1,'s',2500),
('p8','n4',1,'s',2500),
('p8','n5',3,'l',15000),
('p8','n6',1,'s',4000),
('p8','n7',1,'s',2500),
('p8','n8',1,'s',2500),
('p8','n9',2,'l',15000),
('p8','n10',1,'s',2500),
('p8','n11',1,'s',2500),
('p8','n12',6,'s',4000),
('p8','n13',2,'s',4000),
('p8','n14',1,'s',4000),
('p8','n15',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
