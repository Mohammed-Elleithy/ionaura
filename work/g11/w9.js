const MK={...MIC,bloom:[0,9]};
const WL={ihy:{...MK,build:ihw},tet:{...MK,build:tetw},dlo:{...MK,build:dlw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
