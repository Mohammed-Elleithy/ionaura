const MK={...MIC,bloom:[0,9]};
const WL={ant:{...LAB,build:antw},lim:{...OUT,exp:1.45,models:['trees','people/farmer'],build:limew},thy:{...LAB,build:thyw},tus:{...MK,build:tuw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
