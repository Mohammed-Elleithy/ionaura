-- v133: B3 top-up (three glucose polymers, three unknown solutions with a water control, ethanol emulsion test, fat molecule, protein chain, misconceptions; molecule builder MOLBUILD) (31 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b3','n1',1,'s',2500),
('b3','n2',1,'s',2500),
('b3','n3',1,'s',2500),
('b3','n4',1,'s',2500),
('b3','n5',1,'s',2500),
('b3','n6',2,'l',15000),
('b3','n7',1,'s',2500),
('b3','n8',3,'l',15000),
('b3','n9',1,'s',2500),
('b3','n10',1,'s',2500),
('b3','n11',1,'s',2500),
('b3','n12',1,'s',2500),
('b3','n13',1,'s',2500),
('b3','n14',2,'l',15000),
('b3','n15',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
