const MK={...MIC,bloom:[0,9]};
const WL={tyr:{...MK,build:tyrw},bfr:{...LAB,build:bfrw},hab:{...OUT,hdri:'sky',turn:0,bgi:.9,exp:1.3,fog:[0xbcd4e4,60,260],build:habw},mtv:{...LAB,build:mtvw}};
const worlds=Object.fromEntries(Object.entries(WL).map(([k,w])=>[k,{...w,build:(K,x)=>{PK(K);return w.build(K,x);}}]));
