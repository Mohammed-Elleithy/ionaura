const SPC={...BASE,bg:['#0a1024','#020308'],env:.25,exp:1.3,amb:.25,bloom:[.25,.85],far:400,key:{p:[-9,6,9],i:3.2,c:0xfff6e8,r:10}};
const WL={ast:{...SPC,build:astw},ngb:{...SPC,build:ngbw},hrn:{...OUT,exp:1.45,models:['trees','people/malea5','people/malea8'],build:hrnw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
