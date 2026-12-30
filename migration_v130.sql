-- v130: P5 top-up (analogue ammeter with two ranges and digital voltmeter set for Paper 6, e.m.f. and p.d. as work per unit charge set; simulator METERSIM) (30 Dec 2026)
insert into public.question_bank(chapter,qid,marks,kind,min_ms) values
('p5','w6',2,'s',4000),
('p5','w7',1,'s',4000),
('p5','w8',2,'s',4000),
('p5','w1',1,'s',4000),
('p5','w2',1,'s',2500),
('p5','w3',2,'s',4000),
('p5','w4',1,'s',2500),
('p5','w5',1,'s',6000)
on conflict (chapter,qid) do update set marks=excluded.marks,kind=excluded.kind,min_ms=excluded.min_ms;
