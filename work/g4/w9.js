const MK={...MIC,bloom:[.05,.95]};
const WL={ivg:{...MK,bloom:[0,9],build:ivgw},hot:{...MK,build:hotw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
