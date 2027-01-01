const WL={amb:{...LAB,bloom:[0,9],exp:1.0,build:ambw},prs:{...MIC,bg:['#7ab0d0','#2a5a78'],bloom:[.1,.95],build:prsw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
