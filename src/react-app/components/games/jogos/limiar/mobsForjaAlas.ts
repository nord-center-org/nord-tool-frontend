import {Group} from "three";
import {bancadaMob} from "./malhasBestiario.ts";
import {brasas,cobre,esmalte,ferro,flange,lente,louca,placa,rebites,tubo} from "./mobsForjaFormas.ts";
export function arraia(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:arraia:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.06,.06]),m=bancadaMob(c);m.ovo(esmalte,[0,1.06,.06],[.445,.226,.556]);
 for(const s of [-1,1]){
   const asa=junta(c,"asa:"+s,[s*.04,1.14,.54]),a=bancadaMob(asa);a.folha(esmalte,[s*.04,1.14,.54],[s*.84,1.31,.22],[s*1.45,.88,-.58],.397,cobre);a.folha(cobre,[s*.12,1.08,.31],[s*.78,.99,-.17],[s*1.02,.84,-.54],.206,esmalte);
   const n=bancadaMob(junta(asa,"bocal:"+s,[s*.471,.88,.204]));tubo(n,[s*.471,.88,.204],.13,.47,ferro,Math.PI/2);flange(n,[s*.471,.88,.451],.129,.046,cobre);lente(n,[s*.471,.88,.475],.069,brasas);lente(m,[s*.16,1.15,.509],.055);
 }
 bancadaMob(junta(c,"cauda",[0,1.03,-.43])).galho(ferro,[[0,1.03,-.43,.127],[.063,.871,-.86,.092],[.21,.75,-1.20,.049],[.33,.68,-1.55,.016]]);
}

export function vigia(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:vigia:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.05,0]),m=bancadaMob(c);m.ovo(esmalte,[0,1.05,0],[.59,.497,.51]);flange(m,[0,1.06,.415],.374,.092,cobre);rebites(m,[0,1.06,.477],.351);
 lente(bancadaMob(junta(c,"visor",[0,1.06,.515])),[0,1.06,.515],.227,brasas);
 for(const s of [-1,1])for(const z of [-.39,.34]){
   const x=s*(z>0?.94:.81),n=s+":"+z,perna=junta(c,"perna:"+n,[s*.45,1.02,z]),a=bancadaMob(perna);a.galho(ferro,[[s*.45,1.02,z,.13],[x,1.14,z-.06,.127]],9);a.ovo(cobre,[x,1.115,z-.06],[.171,.165,.167]);
   const joelho=junta(perna,"joelho:"+n,[x,1.14,z-.06]);bancadaMob(joelho).galho(ferro,[[x,1.14,z-.06,.127],[x+s*.04,.66,z+.06,.093],[x+s*.27,.11,z+.23,.075]],9);
   const pist=bancadaMob(junta(joelho,"pistao:"+n,[x+s*.164,.405,z+.15]));tubo(pist,[x+s*.164,.405,z+.15],.041,.46,louca,.22,-s*.38);
   placa(bancadaMob(junta(joelho,"pe:"+n,[x+s*.27,.11,z+.23])),[x+s*.26,.074,z+.29],[.244,.145,.32],ferro,0,s*.04);
 }
 for(const x of [-.22,.22]){tubo(m,[x,1.51,-.21],.085,.294,ferro);flange(m,[x,1.657,-.21],.093,.025,cobre,Math.PI/2);}
}

export function vagalume(g:Group){
 const junta=(pai:Group,n:string,p:[number,number,number])=>{const j=new Group(),q=new Group();j.name="forja:vagalume:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.11,.11]),m=bancadaMob(c);m.ovo(ferro,[0,1.11,.11],[.26,.291,.34]);
 const amp=bancadaMob(junta(c,"ampola",[0,.95,-.117]));amp.ovo("#eaa06a",[0,.89,-.27],[.215,.30,.289],-.44,true);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=.221*Math.cos(a),y=.91+.23*Math.sin(a);amp.galho(cobre,[[x*.52,.96,.012,.039],[x,y,-.30,.036],[x*.49,.83+(y-.91)*.48,-.55,.022]],7);}
 flange(m,[0,.95,-.117],.20,.047,esmalte,-.32);
 for(const s of [-1,1]){
   lente(m,[s*.100,1.212,.393],.059);bancadaMob(junta(c,"antena:"+s,[s*.106,1.32,.225])).galho(cobre,[[s*.106,1.32,.225,.036],[s*.195,1.51,.30,.026],[s*.367,1.56,.327,.013]]);
   bancadaMob(junta(c,"asa:"+s,[s*.156,1.19,.113])).folha(louca,[s*.156,1.19,.113],[s*.66,1.46,-.01],[s*.91,1.389,-.30],.141,esmalte);
   bancadaMob(junta(c,"asaBaixa:"+s,[s*.159,1.05,.016])).folha("#739f98",[s*.159,1.05,.016],[s*.573,1.19,-.25],[s*.735,1.177,-.42],.115,cobre);
 }
}
