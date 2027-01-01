const MK={...MIC,bloom:[0,9]};
const WL={scr:{...OUT,exp:1.45,build:scrw},fer:{...OUT,exp:1.45,build:ferw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
