import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { ACO,COBRE,GELO,NEVE,AZUL,LENTE,ESC,AMBAR,LADOS,placaGeada } from "./mobsGeadaMateriais.ts";

type P=[number,number,number];
function junta(pai:T.Group,nome:string,p:P){
  const j=new T.Group(),g=new T.Group();j.name="draco:"+nome;j.position.set(...p);
  g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
}
export const EIXO_VITRAL_L=new T.Vector3(.96-1.13,1.30-2.02,-.62-.02).normalize();
function asaGeada(torax:T.Group,s:number){
  const v:P[]=[
    [s*.25,1.19,.30],[s*.60,1.51,.21],[s*1.13,2.02,.02],[s*1.59,2.08,-.19],[s*1.40,1.51,-.36],
    [s*1.18,1.26,-.48],[s*.96,1.30,-.62],[s*.76,.91,-.71],[s*.53,1.08,-.41],
  ];
  const asa=junta(torax,"asa:"+s,v[0]),m=bancadaMob(asa),ponta=bancadaMob(junta(asa,"vitral:"+s,v[2]));
  const paines=[[0,1,8],[1,2,6],[1,6,8],[2,3,4],[2,4,5],[2,5,6],[6,7,8]];
  paines.forEach((tri,i)=>{
    if(i===3||i===(s>0?6:4))return;
    const vs=tri.map(k=>v[k]),centro=vs[0].map((n,k)=>(n+vs[1][k]+vs[2][k])/3);
    const pos=vs.flatMap(p=>p.map((x,k)=>x*.92+centro[k]*.08));
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
    (i>=3&&i<=5?ponta:m).malha(geo,i%2?GELO:AZUL);
  });
  for(const c of [[0,1,2],[2,6],[1,6,7],[0,8,6]])m.galho(COBRE,c.map((j,k)=>[...v[j],k===0?.042:.021]),7);
  for(const c of [[2,3,4],[4,5,6],[2,5]])ponta.galho(COBRE,c.map((j,k)=>[...v[j],k===0?.026:.017]),7);
  for(const i of [0,2,6])m.ovo(ACO,v[i],[.057,.057,.057]);
}

export function dracoInverno(raiz:T.Group){
  const corpo=junta(raiz,"corpo",[0,.94,-.025]),m=bancadaMob(corpo);
  const peito=junta(corpo,"peito",[0,1.01,.255]),torax=bancadaMob(peito);
  m.ovo(ESC,[0,.93,-.16],[.387,.381,.76],.13);
  torax.ovo("#547e89",[0,1.01,.255],[.365,.394,.46],.33);
  const nucleo=torax.gema(LENTE,[0,1.031,.665],[.118,.201,.053]);nucleo.name="draco:nucleo";
  const pescoco=junta(peito,"pescoco",[0,.96,.34]),n=bancadaMob(pescoco);
  n.galho(AZUL,[[0,.96,.34,.273],[0,1.29,.518,.214],[0,1.59,.74,.179],[0,1.65,.89,.135]],12);
  const cabeca=junta(pescoco,"cabeca",[0,1.63,.86]),c=bancadaMob(cabeca);
  c.ovo(ACO,[0,1.64,.963],[.24,.20,.31],-.13);
  c.rocha(NEVE,[0,1.598,1.145],[.209,.127,.244],.21);
  const boca=junta(cabeca,"mandibula",[0,1.50,.915]),b=bancadaMob(boca);
  b.ovo(ESC,[0,1.501,1.07],[.169,.052,.225],-.13);
  b.ovo(LENTE,[0,1.532,1.13],[.126,.018,.131],0,true);
  const sopro=new T.Group();sopro.name="draco:origem-sopro";sopro.position.set(0,1.512,1.30);cabeca.add(sopro);
  const eixos:P[]=[[0,.82,-.61],[-.12,.53,-.94],[-.41,.46,-1.25],[-.62,.60,-1.49],[-.63,.87,-1.70],[-.48,.91,-1.87]];
  const raios=[.22,.171,.121,.081,.031,.006];
  const cauda=junta(corpo,"cauda",[...eixos[0]]);
  const k=bancadaMob(cauda);
  k.galho(ESC,eixos.slice(0,3).map((p,i)=>[...p,raios[i]]),10);
  k.ovo(ESC,eixos[2],[.12,.12,.12]);
  bancadaMob(junta(cauda,"ponta-cauda",[...eixos[2]])).galho(ESC,eixos.slice(2).map((p,i)=>[...p,raios[i+2]]),10);
  for(const s of LADOS){
    asaGeada(peito,s);
    c.olho(s*.143,1.70,1.137,.049,AMBAR);
    c.galho(GELO,[[s*.155,1.759,.82,.08],[s*.237,1.951,.72,.05],[s*.271,2.12,.49,.003]],7);
    c.galho(NEVE,[[s*.113,1.54,1.252,.033],[s*.113,1.495,1.246,.021],[s*.096,1.46,1.245,.004]],6);
    for(const z of [-.56,.35]){
      const id=(z>0?"frente:":"tras:")+s,anca:P=[s*.244,.98,z],joelho:P=[s*.39,.57,z-.09],tornozelo:P=[s*.35,.20,z+.04];
      const perna=junta(corpo,"perna:"+id,anca),a=bancadaMob(perna);
      a.galho(ACO,[[...anca,.145],[...joelho,.122]],9);
      a.ovo(ACO,joelho,[.125,.13,.124]);
      const canela=junta(perna,"joelho:"+id,joelho),k=bancadaMob(canela);
      k.galho(ACO,[[...joelho,.121],[...tornozelo,.091]],9);
      const pata=bancadaMob(junta(canela,"pata:"+id,tornozelo));
      pata.galho(ACO,[[...tornozelo,.092],[s*.391,.094,z+.216,.085]],9);
      for(let i=0;i<3;i++){
        const x=s*.38+(i-1)*.062;
        pata.galho(GELO,[[x,.102,z+.216,.043],[x,.053,z+.31,.035],[x,.037,z+.409,.004]],6);
      }
    }
    for(let i=0;i<4;i++){
      const oficina=i<2?n:m;
      placaGeada(oficina,[s*(.067+i*.039),1.56-i*.093,.505-i*.261],[.09,.21,.12],i%2?NEVE:GELO,s*.44+i*.62);
    }
  }
}
