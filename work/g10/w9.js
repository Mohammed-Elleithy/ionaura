const MK={...MIC,bloom:[0,9]};
const WL={gal:{...LAB,build:galw},mtn:{...LAB,build:mtnw},cmz:{...MK,build:cmpz},nrg:{...MK,build:nrgw},pet:{...LAB,build:petw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
