const MK={...MIC,bloom:[0,9]};
const WL={tfr:{...MK,build:tfw},vis:{...LAB,build:visw},pep:{...MK,build:pepw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
