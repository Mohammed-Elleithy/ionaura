const WL={clk2:{...LAB,build:clw},crw:{...OUT,exp:1.45,models:['trees','people/femalea4'],build:crww},whb:{...OUT,exp:1.45,models:['trees','people/malea8'],build:whbw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
