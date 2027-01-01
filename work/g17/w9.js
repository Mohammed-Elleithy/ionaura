const MK={...MIC,bloom:[0,9]};
const WL={sil:{...LAB,build:silw},fe3:{...LAB,build:fe2w},men:{...MK,build:menw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
