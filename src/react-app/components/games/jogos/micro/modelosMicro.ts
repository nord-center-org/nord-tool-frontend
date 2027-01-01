import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MICRO_LARGADA, MICRO_MEIA_PISTA, desvioPistaMicro, pontoPistaMicro, type PistaMicro } from "../../../../utils/games/microCorrida.ts";

type Secao = readonly [x: number, largura: number, base: number, ombro: number, topo: number, larguraTopo: number];
/** Casca longitudinal original, seis faces e tampas separadas. O +X continua sendo a frente. */
function loft(secoes: readonly Secao[]) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i < secoes.length; i++) {
    const [x, w, b, o, t, wt] = secoes[i];
    const anel = [[b,-w*.78],[b,w*.78],[o,w],[t,wt],[t,-wt],[o,-w]];
    for (let j = 0; j <= 6; j++) { const [y,z] = anel[j % 6]; pos.push(x,y,z); uv.push(i/(secoes.length-1),j/6); }
  }
  for(let i=0;i<secoes.length-1;i++) for(let j=0;j<6;j++) {
    const a=i*7+j,b=a+7; idx.push(a,b,b+1,a,b+1,a+1);
  }
  for(const i of [0,secoes.length-1]) {
    const [x,w,b,o,t,wt]=secoes[i], start=pos.length/3;
    for(const [y,z] of [[b,-w*.78],[b,w*.78],[o,w],[t,wt],[t,-wt],[o,-w]]) {pos.push(x,y,z);uv.push((z/w+1)/2,(y-b)/(t-b));}
    for(let j=1;j<5;j++) idx.push(...(i===0?[start,start+j,start+j+1]:[start,start+j+1,start+j]));
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();return g;
}
function placa(pontos: readonly (readonly [number,number])[], altura: number, espessura: number) {
  const shape=new T.Shape();pontos.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:espessura,bevelEnabled:false,curveSegments:1,steps:1}).rotateX(-Math.PI/2).translate(0,altura,0);
  return g;
}
function unir(partes: T.BufferGeometry[]) {
  const sem=partes.map(g=>g.index?g.toNonIndexed():g);const m=mergeGeometries(sem,false);
  sem.forEach(g=>g.dispose());partes.forEach(g=>{if(!sem.includes(g))g.dispose()});
  if(!m)throw Error("Família de malha Micro incompatível");m.computeBoundingBox();return m;
}
const eixos=[-.017,.015] as const, lados=[-1,1] as const;
export const POS_RODAS_MICRO=eixos.flatMap(x=>lados.map(l=>({x,y:.0092,z:l*.014,frente:x>0})));
export function geometriaRodaMicro(){
  const perfil=[[.005,-.0041],[.0081,-.0041],[.0092,-.0029],[.0092,.0029],[.0081,.0041],[.005,.0041],[.005,-.0041]];
  // Aro aberto com cinco raios em cada face: a rotação fica visível, não só matemática.
  const faces:T.BufferGeometry[]=[new T.CylinderGeometry(.0016,.0016,.0087,10).rotateX(Math.PI/2)];
  for(const lado of [-1,1]){
    const z=lado*.00435;faces.push(new T.RingGeometry(.0038,.0052,12).translate(0,0,z));
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      faces.push(new T.PlaneGeometry(.0035,.00094).rotateZ(a).translate(Math.cos(a)*.0029,Math.sin(a)*.0029,z));
    }
  }
  return {pneu:new T.LatheGeometry(perfil.map(([r,y])=>new T.Vector2(r,y)),14).rotateX(Math.PI/2),aro:unir(faces)};
}
export function geometriaMonopostoMicro() {
  const casco=loft([[-.027,.008,.005,.011,.015,.004],[-.020,.012,.004,.016,.021,.007],[-.010,.013,.004,.017,.024,.007],[.002,.011,.004,.014,.019,.006],[.010,.007,.004,.010,.014,.004],[.023,.0045,.004,.008,.011,.0035],[.028,.003,.005,.0075,.009,.0024]]);
  const frente=placa([[.020,-.018],[.028,-.018],[.032,-.012],[.028,0],[.032,.012],[.028,.018],[.020,.018],[.023,0]],.0045,.003);
  const traseira=placa([[-.031,-.017],[-.022,-.017],[-.023,-.008],[-.021,0],[-.023,.008],[-.022,.017],[-.031,.017]],.022,.003);
  const laterais=placa([[-.023,-.013],[.009,-.010],[.016,-.006],[.017,.006],[.009,.010],[-.023,.013],[-.028,.008],[-.028,-.008]],.004,.002);
  const suportes=lados.map(s=>placa([[-.029,s*.015],[-.021,s*.015],[-.021,s*.017],[-.029,s*.017]],.01,.015));
  const corpo=unir([casco,frente,traseira,...suportes]);
  const cockpit=loft([[-.012,.004,.019,.021,.024,.003],[-.009,.006,.019,.024,.026,.004],[.001,.005,.018,.020,.022,.003],[.007,.0025,.013,.016,.018,.0015]]);
  const suspensao=lados.flatMap(l=>[
    placa([[.005,l*.005],[.010,l*.005],[.017,l*.013],[.014,l*.015]],.008,.002),
    placa([[.021,l*.004],[.024,l*.004],[.016,l*.015],[.013,l*.013]],.008,.002),
  ]);
  const escuro=unir([laterais,cockpit,...suspensao,placa([[-.026,-.003],[-.021,-.003],[-.021,.003],[-.026,.003]],.025,.003)]);
  const capacete=unir([new T.SphereGeometry(.0045,10,7).scale(1,.86,.96).translate(-.006,.027,0)]);
  const {pneu:basePneu,aro:baseAro}=geometriaRodaMicro();
  const rodas: T.BufferGeometry[]=[], aros: T.BufferGeometry[]=[];
  for(const p of POS_RODAS_MICRO){rodas.push(basePneu.clone().translate(p.x,p.y,p.z));aros.push(baseAro.clone().translate(p.x,p.y,p.z));}
  basePneu.dispose();baseAro.dispose();
  return {corpo,escuro,capacete,pneus:unir(rodas),aros:unir(aros)};
}

export type FamiliaMicro = "garagem"|"deserto"|"costa"|"urbano"|"frio";
export const FAMILIA_MICRO: Readonly<Record<PistaMicro,FamiliaMicro>> = {
  oficina:"garagem",cafe:"garagem",brinquedo:"garagem",serra:"garagem",dunas:"deserto",porto:"costa",cerrado:"garagem",geleira:"frio",viaduto:"urbano",pedreira:"deserto",mangue:"costa",vulcao:"deserto",floresta:"garagem",cidade:"urbano",oceano:"costa",mina:"urbano",salina:"deserto",laranjal:"garagem",farol:"costa",lunar:"frio",
};
/** Pavilhão/box com cobertura inclinada e beiral na própria malha. Dimensões locais unitárias. */
export function geometriaBoxMicro(familia: FamiliaMicro) {
  const alta=familia==="urbano"?.92:familia==="frio"?1:.70;
  const tronco=loft([[-.5,.45,0,.48,.52,.36],[-.44,.5,0,.54,.60,.45],[.44,.5,0,.54,.60,.45],[.5,.45,0,.48,.52,.36]]);
  const cobertura=loft([[-.55,.53,.52,.60,alta-.08,.36],[-.44,.55,.55,.65,alta,.20],[.44,.55,.55,.65,alta,.20],[.55,.53,.52,.60,alta-.08,.36]]);
  return {tronco,cobertura};
}
/** Árvores/dunas/cristais em cinco silhuetas contínuas, nunca cones soltos na cena. */
export function geometriaCopaMicro(familia:FamiliaMicro){
  const perfil:Record<FamiliaMicro,number[][]>={
    garagem:[[.08,0],[.28,.15],[.70,.25],[.96,.53],[.83,.81],[.42,1.00],[0,1.12]],
    costa:[[.07,0],[.22,.36],[.71,.55],[.98,.7],[.66,.88],[.34,.97],[0,1.04]],
    deserto:[[.15,0],[.43,.05],[.78,.21],[.61,.44],[.30,.59],[0,.70]],
    urbano:[[.08,0],[.48,.22],[.74,.40],[.65,.81],[.37,1.05],[0,1.16]],
    frio:[[.10,0],[.52,.12],[.84,.32],[.66,.61],[.45,.79],[0,1.16]],
  };
  return new T.LatheGeometry(perfil[familia].map(([r,y])=>new T.Vector2(r,y)),familia==="frio"||familia==="deserto"?7:12);
}

/** Reserva física do miolo (plataforma e pit): cada prop cabe num disco completamente fora da pista e do pit. */
export function locaisDecorMicro(pista:PistaMicro) {
  const centrais=.130, lugares: {x:number; z:number; raio:number; indice:number}[]=[];
  for(let i=1;i<12;i++){
    const a=MICRO_LARGADA+i*Math.PI/6, inner=pontoPistaMicro(pista,a,-MICRO_MEIA_PISTA);
    const limite=Math.hypot(inner.x-.5,inner.y-.5), livre=limite-centrais-.012;
    if(livre<.020)continue;
    const r=centrais+.006+livre/2, p=pontoPistaMicro(pista,a,-MICRO_MEIA_PISTA-(limite-r));
    let raio=Math.min(.035,livre/2-.004);
    for(;raio>=.008;raio-=.002){
      if(lugares.some(v=>Math.hypot(v.x-(p.x-.5),v.z-(p.y-.5))<v.raio+raio+.004))continue;
      const livreEmVolta=Array.from({length:24},(_,j)=>{
        const t=j*Math.PI/12, x=p.x+Math.cos(t)*(raio+.004),y=p.y+Math.sin(t)*(raio+.004);
        return Math.hypot(x-.5,y-.5)>=centrais && desvioPistaMicro(pista,x,y)<=-MICRO_MEIA_PISTA-.003;
      }).every(Boolean);
      if(livreEmVolta){lugares.push({x:p.x-.5,z:p.y-.5,raio,indice:i});break;}
    }
  }
  return lugares;
}

/** Marco cênico próprio de cada família, escala unitária, sem colisão nova. */
export function geometriaMarcoMicro(familia:FamiliaMicro){
  const perfil:Record<FamiliaMicro,number[][]>={
    garagem:[[.46,0],[.54,.07],[.42,.15],[.42,.68],[.54,.75],[.50,.84],[0,.99]],
    costa:[[.42,0],[.46,.08],[.36,.16],[.29,.76],[.48,.78],[.48,.92],[.29,1.03],[0,1.12]],
    deserto:[[.52,0],[.52,.08],[.30,.12],[.25,.63],[.56,.70],[.56,.78],[.33,.86],[0,.9]],
    urbano:[[.55,0],[.55,.12],[.46,.12],[.46,.34],[.35,.34],[.35,.57],[.28,.57],[.28,1.04],[0,1.04]],
    frio:[[.5,0],[.52,.10],[.36,.13],[.36,.48],[.49,.50],[.49,.69],[.42,.84],[.24,.97],[0,1.02]],
  };
  const g=new T.LatheGeometry(perfil[familia].map(([r,y])=>new T.Vector2(r,y)),familia==="urbano"?4:12);
  if(familia==="urbano")g.rotateY(Math.PI/4);return g;
}

/** Mapeamento horizontal ou vertical de faixas e paredes; costura angular repete inteiro. */
export function uvFaixaMicro(data:readonly number[]) {
  const uv:number[]=[];
  for(let i=0;i<data.length;i+=9){
    const [x0,y0,z0,x1,y1,z1,x2,y2,z2]=data.slice(i,i+9);
    const areaXZ=(x1-x0)*(z2-z0)-(z1-z0)*(x2-x0);
    const a0=Math.atan2(z0,x0);
    if(Math.abs(areaXZ)>1e-10){for(const [x,z] of [[x0,z0],[x1,z1],[x2,z2]])uv.push(x*14,z*14);}
    else {
      const pontos=[[x0,y0,z0],[x1,y1,z1],[x2,y2,z2]];
      const angular:number[]=[]; // decide pelo comprimento projetado abaixo
      for(let j=0;j<pontos.length;j++){const [x,,z]=pontos[j];let a=Math.atan2(z,x);while(a-a0>Math.PI)a-=Math.PI*2;while(a-a0< -Math.PI)a+=Math.PI*2;angular[j]=a;}
      const usarAngulo=Math.max(...angular)-Math.min(...angular)>1e-8;
      const usarX=Math.max(x0,x1,x2)-Math.min(x0,x1,x2)>=Math.max(z0,z1,z2)-Math.min(z0,z1,z2);
      pontos.forEach(([x,y,z],j)=>uv.push(usarAngulo?angular[j]*16/(Math.PI*2):(usarX?x:z)*14,y*14));
    }
  }
  return uv;
}
/** Placa segue o plano inclinado do ombro do pavilhão; z tem apenas folga anti z-fighting. */
export function geometriaPainelBoxMicro(x0:number,x1:number,y0:number,y1:number){
  const pos:number[]=[];
  for(const [x,y] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]])pos.push(x,y,-(.39+(.5-.39)*y/.54)-.008);
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();return g;
}
