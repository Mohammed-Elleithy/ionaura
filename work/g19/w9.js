const MK={...MIC,bloom:[0,9]};
const WL={smg:{...OUT,hdri:'sky',turn:2,bgi:.7,exp:1.25,fog:[0xc8a070,24,110],models:['trees','car'],build:smgw},scr:{...OUT,exp:1.45,build:scrw},fer:{...OUT,exp:1.45,build:ferw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
