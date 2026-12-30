import * as T from "three";
import {estiloTorreSentinelaWilddraw} from "./estilosTorreSentinelaWilddraw.ts";
import type {BiomaLimiar} from "./catalogoBiomasWilddraw.ts";

/** Dimensões locais (o terreno converte X/Z por 2,2 e Y por 1,25). */
export const TORRE_SENTINELA = {raioDeck:1.04,deck:2.02,raioCorpo:.29,alturaAmeia:.20};
export const elevacaoSentinelaWilddraw = (alturaTerreno=1.25)=>TORRE_SENTINELA.deck*alturaTerreno;
export function fracaoTorreVisualWilddraw(defesa:{integridade:number;sinalDano:number}|undefined,passo:number){
  if(!defesa||defesa.integridade>0)return 1;
  const f=Math.max(0,Math.min(1,(passo-defesa.sinalDano)/33));
  return 1-f*f;
}
export function alturaDisparoSentinelaWilddraw(distancia:number,altura=1.25) {
  // Rampa linear desde a mão do arqueiro até o plano de combate, sem saltos.
  const k=Math.max(0,Math.min(1,(distancia-TORRE_SENTINELA.raioDeck*2.2)/2.5));
  return elevacaoSentinelaWilddraw(altura)*(1-k);
}
export const raioDeckSentinelaWilddraw=(jogadores:number)=>jogadores===1?.64:TORRE_SENTINELA.raioDeck;
export function fundacaoTorreSentinelaWilddraw(centro:number,amostras:readonly number[]){
  return Math.max(.22,centro-Math.min(centro,...amostras.filter(Number.isFinite))+.11);
}
export function criarTorreSentinelaWilddraw(luz:string,jogadores=8,bioma:BiomaLimiar="jardim",profundidade=.22) {
  const estilo=estiloTorreSentinelaWilddraw(bioma),tomPedra=new T.Color(estilo.pedra),tomAresta=new T.Color(estilo.aresta);
  const escalaDeck=raioDeckSentinelaWilddraw(jogadores)/TORRE_SENTINELA.raioDeck;
  const g=new T.Group(); g.name="torre-sentinela-medieval";g.userData={bioma,familia:estilo.familia,nome:estilo.nome};
  const mats={
    argamassa:new T.MeshStandardMaterial({color:new T.Color(estilo.pedra).multiplyScalar(.46),roughness:.97,emissive:estilo.pedra,emissiveIntensity:.17}),
    pedra:new T.MeshStandardMaterial({color:"#ffffff",roughness:.92,emissive:estilo.pedra,emissiveIntensity:.19}),
    cantaria:new T.MeshStandardMaterial({color:estilo.aresta,roughness:.87,emissive:estilo.aresta,emissiveIntensity:.15}),
    pavimento:new T.MeshStandardMaterial({color:"#ffffff",roughness:.96,emissive:estilo.pedra,emissiveIntensity:.17}),
    ferro:new T.MeshStandardMaterial({color:estilo.metal,roughness:.62,metalness:.55}),
    madeira:new T.MeshStandardMaterial({color:estilo.madeira,roughness:.83}),
    runa:new T.MeshStandardMaterial({color:estilo.marca,emissive:new T.Color(luz).lerp(new T.Color(estilo.marca),.75),emissiveIntensity:.37,roughness:.62}),
  };
  const cil=(r1:number,r2:number,h:number,y:number,mat:T.Material,n=16)=>{
    const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),mat);o.position.y=y;g.add(o);return o;
  };
  // Fundação escavada avança abaixo da menor amostra de solo; plinto toca
  // a alvenaria e fica dentro de .70 lógico de raio, sem bloquear os mobs.
  const base=cil(.31,.318,profundidade+.08,(.08-profundidade)/2,mats.argamassa);base.name="fundacao-apoiada";
  cil(.31,.318,.14,.055,mats.cantaria);
  cil(.318,.318,.042,.105,mats.cantaria);
  cil(.26,.31,.17,.19,mats.cantaria);
  cil(.245,.26,1.65,1.085,mats.argamassa,24);
  cil(.98*escalaDeck,.30,.24,1.83,mats.cantaria,24);
  cil(raioDeckSentinelaWilddraw(jogadores),.98*escalaDeck,.08,1.98,mats.cantaria,24);
  const o=new T.Object3D(),c=new T.Color();
  const brick=(n:number,mat:T.Material)=>{
    const s=new T.Shape();s.moveTo(-.45,-.45);s.lineTo(.45,-.45);s.lineTo(.45,.45);s.lineTo(-.45,.45);s.closePath();const geo=new T.ExtrudeGeometry(s,{depth:.9,bevelEnabled:true,bevelSegments:1,bevelSize:.05,bevelThickness:.05,steps:1});geo.translate(0,0,-.45);const mesh=new T.InstancedMesh(geo,mat,n);g.add(mesh);return mesh;
  };
  const stones=brick(104,mats.pedra),slabs=brick(48,mats.pavimento),merlons=brick(16,mats.pedra);
  let si=0,pi=0,mi=0;
  const piece=(mesh:T.InstancedMesh,index:number,x:number,y:number,z:number,sx:number,sy:number,sz:number,a:number,tom:string)=>{
    o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(sx,sy,sz);o.updateMatrix();mesh.setMatrixAt(index,o.matrix);mesh.setColorAt(index,c.set(tom));
  };
  const cores=[.76,.92,1.1,.86,.98,.68].map((f,i)=>"#"+(i%3===2?tomAresta.clone():tomPedra.clone()).multiplyScalar(f).getHexString());
  for(let row=0;row<13;row++)for(let i=0;i<8;i++){
    const a=(i+(row%2)*.5)*Math.PI*2/8,r=.255-row*.0008;
    const j=row*8+i;
    piece(stones,si++,Math.sin(a)*r,.309+row*.118,Math.cos(a)*r,.194-(j%3)*.004,.113,.067,a,cores[(j*7+row*3)%cores.length]);
  }
  cil(.19,.19,.022,2.02,mats.cantaria,16);
  // Piso: lajes em três anéis com junta fina e centro livre para um ou oito arqueiros.
  for(let row=0;row<3;row++){
    const n=[8,16,24][row],r=[.17,.48,.77][row]*escalaDeck;
    for(let i=0;i<n;i++){
      const a=(i+.5*(row%2))*Math.PI*2/n;
      piece(slabs,pi++,Math.sin(a)*r,2.010,Math.cos(a)*r,[.125,.169,.18][row]*escalaDeck,.02,.29*escalaDeck,a,cores[(i+row*3)%cores.length]);
    }
  }
  // Intervalos das ameias deixam os arqueiros e arcos visíveis e evitam uma parede contínua.
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI*2/8,r=.954*escalaDeck;
    piece(merlons,mi++,Math.sin(a)*r,2.10,Math.cos(a)*r,.22*escalaDeck,.16,.16*escalaDeck,a,cores[(i+2)%cores.length]);
    piece(merlons,mi++,Math.sin(a)*r,2.205,Math.cos(a)*r,.27*escalaDeck,.05,.20*escalaDeck,a,cores[(i+3)%cores.length]);
  }
  for(const m of [stones,slabs,merlons]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}
  // Fenestras estreitas com recessos escuros e arremate de pedra.
  const caixa=(x:number,y:number,z:number,sx:number,sy:number,sz:number,a:number,mat:T.Material)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);mesh.position.set(x,y,z);mesh.rotation.y=a;g.add(mesh);return mesh;
  };
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.26,ux=Math.sin(a),uz=Math.cos(a);
    caixa(ux*.295,1.12,uz*.295,.095,.30,.011,a,mats.ferro);
    caixa(ux*.30,1.30,uz*.30,.15,.055,.038,a,mats.cantaria);
    caixa(ux*.30,.94,uz*.30,.16,.048,.04,a,mats.cantaria);
    caixa(ux*.31,1.68,uz*.31,.09,.05,.036,a,mats.runa);
  }
  // Cachorros de cantaria em balanço: sustentam o adarve elevado sem invadir a
  // zona de contato da defesa. A base mantém o diâmetro lógico (até 0,70).
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,ux=Math.sin(a),uz=Math.cos(a);
    const de=new T.Vector3(ux*.26,1.24,uz*.26),ate=new T.Vector3(ux*.90*escalaDeck,1.87,uz*.90*escalaDeck);
    const suporte=new T.Mesh(new T.BoxGeometry(.105,de.distanceTo(ate),.13),mats.madeira);
    suporte.position.copy(de).lerp(ate,.5);suporte.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),ate.clone().sub(de).normalize());g.add(suporte);
    caixa(ux*.77*escalaDeck,1.84,uz*.77*escalaDeck,.15,.085,.31,a,mats.cantaria);
  }
  // Portal frontal arqueado, pranchas e ferragens, embutido na face da torre.
  const portal=new T.Shape();portal.moveTo(-.23,.20);portal.lineTo(.23,.20);portal.lineTo(.23,.74);portal.absarc(0,.74,.23,0,Math.PI,false);portal.lineTo(-.23,.20);
  const porta=new T.Mesh(new T.ExtrudeGeometry(portal,{depth:.026,bevelEnabled:false,curveSegments:9}),mats.madeira);porta.position.z=.283;porta.scale.x=.53;g.add(porta);
  // Guarnição de cantaria em arco, com juntas individuais.
  const moldura=new T.Shape();moldura.moveTo(-.30,.2);moldura.lineTo(-.30,.74);moldura.absarc(0,.74,.30,Math.PI,0,true);moldura.lineTo(.30,.20);moldura.lineTo(.23,.20);moldura.lineTo(.23,.74);moldura.absarc(0,.74,.23,0,Math.PI,false);moldura.lineTo(-.23,.20);moldura.closePath();
  const arco=new T.Mesh(new T.ExtrudeGeometry(moldura,{depth:.038,bevelEnabled:false,curveSegments:9}),mats.cantaria);arco.position.z=.294;arco.scale.x=.53;g.add(arco);
  for(const y of [.40,.63])caixa(0,y,.315,.207,.035,.012,0,mats.ferro);
  for(const x of [-.13,0,.13])caixa(x*.53,.49,.312,.012,.57,.012,0,mats.argamassa);
  caixa(.053,.53,.326,.044,.06,.025,0,mats.ferro);
  // Um motivo estrutural por família, preso à face ou adarve; nenhum detrito flutua.
  for(const lado of [-1,1]){
    const x=lado*.20;
    if(estilo.familia==="jardim"||estilo.familia==="madeira"){
      const vine=new T.Mesh(new T.CylinderGeometry(.016,.027,.98,6),mats.madeira);vine.position.set(x,.82,.25);vine.rotation.z=lado*.11;vine.name="raiz-ancorada";g.add(vine);
      for(let i=0;i<3;i++){const f=new T.Mesh(new T.SphereGeometry(.064,6,4),mats.runa);f.scale.set(1,.46,.55);f.position.set(x+lado*.02,.52+i*.23,.28);g.add(f);}
    }else if(estilo.familia==="gelo"||estilo.familia==="mineral"||estilo.familia==="lava"){
      for(let i=0;i<3;i++){const cristal=new T.Mesh(new T.ConeGeometry(.048,.16+i*.025,5),mats.runa);cristal.position.set(x,.36+i*.18,.263);cristal.rotation.z=lado*.17;cristal.name=estilo.familia==="lava"?"veio-basaltico":"cristal-fixado";g.add(cristal);}
    }else if(estilo.familia==="metal"){
      for(let i=0;i<3;i++){const aro=new T.Mesh(new T.TorusGeometry(.065,.012,5,9),mats.ferro);aro.position.set(x,.45+i*.19,.26);aro.name="rebite-condutor";g.add(aro);}
    }else if(estilo.familia==="maritima"||estilo.familia==="fungo"){
      for(let i=0;i<3;i++){const leque=new T.Mesh(new T.SphereGeometry(.075,7,5),mats.runa);leque.position.set(x,.38+i*.22,.265);leque.scale.set(1,.45,.52);leque.rotation.z=lado*.4;leque.name="leque-fixado";g.add(leque);}
    }else if(estilo.familia==="osso"){
      const osso=new T.Mesh(new T.CylinderGeometry(.032,.06,.81,7),mats.cantaria);osso.position.set(x,.68,.25);osso.rotation.z=lado*.14;osso.name="costela-de-apoio";g.add(osso);
    }else{
      const disco=new T.Mesh(new T.OctahedronGeometry(.086),mats.runa);disco.position.set(x,1.41,.263);disco.scale.set(.62,1.45,.28);disco.name="insignia-monolitica";g.add(disco);
    }
  }
  return g;
}

/** Ruína baixa da torre, apoiada no mesmo centro; não recria o terreno. */
export function criarRuinaSentinelaWilddraw(bioma:BiomaLimiar,profundidade=.22){
 const g=new T.Group();g.name="ruina-sentinela";
 const estilo=estiloTorreSentinelaWilddraw(bioma),pedra=new T.MeshStandardMaterial({color:estilo.pedra,roughness:.96}),cantaria=new T.MeshStandardMaterial({color:estilo.aresta,roughness:.92});
 const sapata=new T.Mesh(new T.CylinderGeometry(.31,.318,profundidade+.08,16),pedra);sapata.position.y=(.08-profundidade)/2;g.add(sapata);
 const base=new T.Mesh(new T.CylinderGeometry(.29,.31,.12,12),cantaria);base.position.y=.06;g.add(base);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,r=.17+i%2*.025,h=.055+(i%3)*.035;const m=new T.Mesh(new T.DodecahedronGeometry(1,0),i%2?pedra:cantaria);m.position.set(Math.cos(a)*r,.08+h*.5,Math.sin(a)*r);m.scale.set(.084,h,.074);m.rotation.y=a;g.add(m);}
 return g;
}
