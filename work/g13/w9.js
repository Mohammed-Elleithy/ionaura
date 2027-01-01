const MK={...MIC,bloom:[0,9]};
const WL={hof:{...LAB,build:hofw},hqe:{...MK,build:hqw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
