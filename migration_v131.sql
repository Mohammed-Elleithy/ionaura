-- v131: B11 top-up (seeds and temperature for Paper 6, ovary and lining in a 32-day cycle, wind and insect pollen, cross-pollination (Extra), zygote chromosomes, HIV and AIDS, condoms; pollination simulator POLLSIM) (31 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('b11','n1',1,'s',4000),
('b11','n2',1,'s',2500),
('b11','n3',2,'l',15000),
('b11','n4',1,'s',2500),
('b11','n5',3,'l',15000),
('b11','n6',1,'s',4000),
('b11','n7',1,'s',2500),
('b11','n8',1,'s',2500),
('b11','n9',1,'s',2500),
('b11','n10',2,'s',4000),
('b11','n11',2,'l',15000),
('b11','n12',1,'s',2500),
('b11','n13',1,'s',4000),
('b11','n14',1,'s',2500),
('b11','n15',1,'s',2500)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
