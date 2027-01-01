const MK={...MIC,bloom:[0,9]};
const WL={lub:{...MK,build:lubw},hil:{...OUT,exp:1.45,models:['trees','car'],build:hilw},sld:{...OUT,exp:1.45,models:['trees','people/femalec1'],build:sldw},pie:{...MK,build:piew},geo:{...MIC,bg:['#8ac0e0','#3a6a88'],bloom:[0,9],build:geow},ta:{...MK,build:taw},tc:{...MK,build:tcw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
