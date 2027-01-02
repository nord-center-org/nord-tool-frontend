import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {cobre,corda,ferro,verde,type P} from "./mobsCobreFormas.ts";

type Curva=[P,P,P];
export function pluma(m:BancadaMob,[a,b,c]:Curva,w:number,tinta:string,ponta:string,lado=0){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),r=new T.Vector3(...c);
 const eixo=r.clone().sub(p).normalize().cross(new T.Vector3(0,1,0));
 if(eixo.lengthSq()<.002)eixo.set(1,0,0);
 eixo.normalize();
 const g=new T.BufferGeometry(),v:number[]=[],rgb:number[]=[],ix:number[]=[];
 const parte=new T.Color(tinta),fio=new T.Color(ponta);const n=12,nf=6;
 for(let i=0;i<=n;i++){
   const t=i/n;
   const centro=p.clone().multiplyScalar((1-t)**2).addScaledVector(q,2*t*(1-t)).addScaledVector(r,t*t);
   const largura=(.012+.988*Math.sin(Math.PI*t**.70)**.79)*(1-t*.36);
   for(let j=0;j<=nf;j++){
     const u=j/nf*2-1;
     const entalhe=1+.026*Math.sin(i*2.8+j*.89)*Math.abs(u);
     const pt=centro.clone().addScaledVector(eixo,u*w*largura*entalhe*(1+lado*u*.23));
     pt.y+=.29*w*largura*(1-u*u)-.011*t*u;
     v.push(pt.x,pt.y,pt.z);
     const borda=.10+.33*Math.abs(u)**2+.16*Math.sin(t*37+Math.abs(u)*1.7)+.25*t**3;
     const cor=parte.clone().lerp(fio,T.MathUtils.clamp(borda,0,1));rgb.push(cor.r,cor.g,cor.b);
     if(i&&j){const o=i*(nf+1)+j,k=o-(nf+1);ix.push(k-1,k,o,k-1,o,o-1);}
   }
 }
 g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
 g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#fff9ee");
 const nervura=q.clone().multiplyScalar(.52).addScaledVector(p,.24).addScaledVector(r,.24);
 nervura.y+=w*.30;
 m.galho(tinta,[[...a,w*.075],[nervura.x,nervura.y,nervura.z,w*.056],[...c,.002]],5);
}
function corpo(m:BancadaMob){
 const forma=new T.SphereGeometry(1,28,20),pos=forma.getAttribute("position"),rgb:number[]=[];
 const dorso=new T.Color("#294d50"),peito=new T.Color("#ded1b4"),garganta=new T.Color("#945e44");
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),d=(1+z*.16);
   pos.setXYZ(i,x*.237*d,.031*z+y*.244*d,z*.427);
   const f=T.MathUtils.clamp((-y+.23)*1.35,0,1);
   const cor=dorso.clone().lerp(peito,f*.96);
   if(z>.32&&y<-.068)cor.lerp(garganta,Math.min(.87,(z-.32)*1.62)*Math.min(1,(-y+.05)*1.45));
   cor.multiplyScalar(.92+.075*Math.sin(z*24+x*12)+.04*Math.cos(y*21+x*8));
   rgb.push(cor.r,cor.g,cor.b);
 }
 forma.setAttribute("color",new T.Float32BufferAttribute(rgb,3));forma.computeVertexNormals();
 m.malha(forma,"#fff6e7",[0,1.053,.027]);
}
export function andorinha(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="cobre:andorinha:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.053,.027]),m=bancadaMob(c);corpo(m);const h=bancadaMob(junta(c,"cabeca",[0,1.161,.344]));h.ovo("#294549",[0,1.161,.344],[.155,.151,.199],-.13);h.ovo("#b98568",[0,1.070,.431],[.128,.087,.110],-.15);h.galho("#333631",[[0,1.090,.484,.042],[0,1.083,.591,.025],[0,1.075,.634,.008]],7);
 for(const s of [-1,1]){const incl=s===1?.084:0;h.ovo("#1b2526",[s*.107,1.173,.474],[.04,.040,.035]);h.ovo("#c6b788",[s*.123,1.175,.495],[.014,.014,.013]);h.ovo("#131a1a",[s*.130,1.174,.504],[.008,.010,.006]);
   const asa=junta(c,"asa:"+s,[s*.101,1.15,.091]),a=bancadaMob(asa);pluma(a,[[s*.101,1.15,.091],[s*.527,1.306+incl,.125],[s*.916,1.421+incl,-.116]],.189,"#365653","#85a48c",s);
   for(let j=0;j<8;j++){const t=j/7,x=.24+t*.67,y=1.19+t*.234+incl*t,p:P=[s*x,y,.095-t*.162];pluma(bancadaMob(junta(asa,"primaria:"+s+":"+j,p)),[p,[s*(x+.21+t*.09),y-.021,-.219-t*.142],[s*(x+.307+t*.227),y-.121+t*.063,-.558-t*.154]],.110-.022*t,j%3?"#364749":"#55736e",j>5?"#946a52":"#789182",s);}
   for(let j=0;j<5;j++){const x=.224+j*.116,p:P=[s*x,1.211+j*.031,.071-j*.029];pluma(bancadaMob(junta(asa,"secundaria:"+s+":"+j,p)),[p,[s*(x+.158),1.231+j*.036,-.042-j*.019],[s*(x+.235),1.208+j*.033,-.206-j*.022]],.062,"#405e5b","#79a89e",s);}
   const cauda=bancadaMob(junta(c,"cauda:"+s,[s*.052,1.004,-.283]));for(let j=0;j<4;j++){const x=.052+j*.023;pluma(cauda,[[s*x,1.004,-.283],[s*(.123+j*.023),1.014,-.634],[s*(.221+j*.051),.968+j*.01,-.759-j*.130]],.057,"#304247","#a0785d",s);}const raiz:[number,number,number,number]=[s*.091,1.007,-.433,.018];for(let j=0;j<3;j++)cauda.galho(j%2?cobre:corda,[raiz,[s*(.177+j*.02),.954+j*.011,-.669,.014],[s*(.280+j*.021),.886+j*.01,-.962,.008]],6);cauda.ovo(verde,[s*.105,1.008,-.454],[.039,.026,.044]);
   bancadaMob(junta(c,"garra:"+s,[s*.085,.862,.05])).galho(ferro,[[s*.085,.862,.05,.026],[s*.131,.837,-.01,.021],[s*.161,.844,-.128,.011]],6);
 }
}
