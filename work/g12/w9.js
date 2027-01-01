const MK={...MIC,bloom:[0,9]};
const WL={hyd:{...MK,build:hydw},grn:{...MK,build:grnw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
