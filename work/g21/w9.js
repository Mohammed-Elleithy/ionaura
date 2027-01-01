const MK={...MIC,bloom:[0,9]};
const WL={acc:{...MK,build:accw},zer:{...LAB,build:zerw},eye:{...MK,build:eyew},bfl:{...MK,build:bflw},vab:{...LAB,build:varw},sol:{...OUT,exp:1.4,build:solw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
