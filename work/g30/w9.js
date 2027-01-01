const OUTD={...OUT,hdri:'sky',turn:0,bgi:.9,exp:1.3,fog:[0xcfd8d0,50,260]};
const WL={pnd:{...OUT,exp:1.45,zoo:['frog'],models:['trees','seabass'],build:pndw},fer:{...OUTD,zoo:['polecat','souslik'],build:ferw},rnf:{...OUT,exp:1.45,zoo:['magpie'],build:rnfw},par:{...DAY,zoo:['magpie'],build:parw},pan:{...DAY,zoo:['+brown-bear'],build:panw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
