const MK={...MIC,bloom:[0,9]};
const WL={clk:{...LAB,bgi:.15,env:.25,amb:.18,exp:1.1,bloom:[.25,.85],key:{p:[-5,9,8],i:1.0,c:0xfff0d8,r:8},build:clkw},frt:{...LAB,build:frtw},sui:{...LAB,models:['people/malea8'],build:suiw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
