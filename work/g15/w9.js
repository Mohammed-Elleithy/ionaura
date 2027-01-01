const MK={...MIC,bloom:[0,9]};
const WL={irn:{...LAB,exp:.75,build:spkw},cta:{...MK,build:catw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
