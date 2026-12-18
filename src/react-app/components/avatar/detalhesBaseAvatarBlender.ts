import * as T from "three";
import { CORES_CAPACETE, FUNCOES } from "../../utils/avatar.ts";
import { BATONS_ESTUDIO as BATONS, CORES_CABELO_ESTUDIO as CORES_CABELO } from "../../utils/avatarEstudio.ts";
import { CORES_OLHOS, type AvatarConfigEstudio as AvatarConfig } from "../../utils/avatarEstudio.ts";
import { cabeloRealista, geometriaFios, materialCabelo } from "./cabeloRealista3d.ts";
import { criarComprimento, malhaMechas, type Mecha3d } from "./mechasEstudio3d.ts";
import { afastarDaPele, normaisCorpo } from "./roupasSimuladas.ts";
import { pesoBracoCorpoHumano } from "./corpoHumano.ts";

const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const gauss=(n:number,m:number,l:number)=>Math.exp(-(((n-m)/l)**2));
const escalaOlho={normal:[1,1,0],amendoado:[1.07,.83,0],redondo:[.92,1.20,0],puxado:[1.10,.8,.18],
  caido:[1.02,.93,-.16],pequeno:[.83,.82,0],grande:[1.16,1.16,0],semicerrado:[1,.59,0]} as const;
const expressao={normal:[1,0],feliz:[.74,.002],piscando:[1,0],sereno:[.86,-.001],surpreso:[1.22,.001],bravo:[.80,-.002]} as const;

// A malha real é indexada uma vez por construção. Os raios só testam triângulos
// na região atingida, e não replicam o nó de cabeça no grafo do avatar.
function criarProjecaoCabeca(g:T.BufferGeometry,minY:number,ignorar?:ArrayLike<number>|null){
  type Tri={a:T.Vector3;b:T.Vector3;c:T.Vector3;centro:T.Vector3};
  type No={caixa:T.Box3;ts:Tri[]|null;ramos:[No,No]|null};
  const p=g.getAttribute("position"),idx=g.getIndex(),tris:Tri[]=[];
  const e=(i:number)=>v(p.getX(i),p.getY(i),p.getZ(i));
  if(idx)for(let i=0;i<idx.count;i+=3){
    const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
    if(Math.max(p.getY(a),p.getY(b),p.getY(c))<minY)continue;
    // Braços erguidos passam acima dos ombros: só a cabeça e o pescoço servem de apoio para o couro do penteado.
    if(ignorar&&Math.max(ignorar[a]??0,ignorar[b]??0,ignorar[c]??0)>.3)continue;
    const A=e(a),B=e(b),C=e(c);
    tris.push({a:A,b:B,c:C,centro:A.clone().add(B).add(C).multiplyScalar(1/3)});
  }
  function no(ts:Tri[]):No{
    const caixa=new T.Box3();
    for(const t of ts)caixa.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
    if(ts.length<=14)return {caixa,ts,ramos:null};
    const s=caixa.getSize(new T.Vector3());
    const eixo=s.x>s.y?(s.x>s.z?"x":"z"):(s.y>s.z?"y":"z");
    ts.sort((a,b)=>a.centro[eixo]-b.centro[eixo]);
    const m=ts.length>>1;
    return {caixa,ts:null,ramos:[no(ts.slice(0,m)),no(ts.slice(m))]};
  }
  const arvore=no(tris),r=new T.Ray(),point=new T.Vector3(),alvo=new T.Vector3();
  return (origem:T.Vector3,direcao:T.Vector3,alcance:number)=>{
    r.set(origem,direcao);
    let perto=alcance;
    const visitar=(atual:No)=>{
      if(!r.intersectsBox(atual.caixa))return;
      if(atual.ts)for(const tri of atual.ts){
        if(!r.intersectTriangle(tri.a,tri.b,tri.c,false,point))continue;
        const d=origem.distanceTo(point);
        if(d<perto){perto=d;alvo.copy(point);}
      }
      else atual.ramos?.forEach(visitar);
    };
    visitar(arvore);
    return perto===alcance?null:alvo.clone();
  };
}

/** Landmarks refer to the source Blender vertex indices, unchanged across Studio morphs. */
export function marco(p:T.BufferAttribute|T.InterleavedBufferAttribute){
  const olho=[v(p.getX(1056),p.getY(1056),p.getZ(1056)),v(p.getX(7748),p.getY(7748),p.getZ(7748))] as const;
  const boca=v(p.getX(495),p.getY(495),p.getZ(495));
  const topo=p.getY(879), testa=p.getY(237), orelhas=[v(p.getX(5520),p.getY(5520),p.getZ(5520)),v(p.getX(12119),p.getY(12119),p.getZ(12119))] as const;
  const sx=(orelhas[1].x-orelhas[0].x)/.1636;
  const sy=(topo-boca.y)/.2017;
  return {olho,boca,topo,testa,orelhas,sx,sy,nuca:p.getZ(5379)};
}

/** Modify only native front-face vertices; no alternative head or copied body is introduced. */
export function deformarExpressoesBaseBlender(pos:Float32Array,c:Partial<AvatarConfig>){
  if(!c.boca&&!c.olhos&&!c.formatoOlhos&&!c.tracos)return;
  if(pos.length/3<13380)return;
  const {olho,boca,sx,sy}=marco(new T.BufferAttribute(pos,3));
  const [wx,wy,inc]=escalaOlho[c.formatoOlhos??"normal"];
  const [abertura,levantar]=expressao[c.olhos??"normal"];
  const mapeamento={seria:[0,0],sorriso:[.006,.001],canto:[.005,.001],aberta:[.001,.014],risada:[.008,.013]} as const;
  const [sorriso,aberturaBoca]=mapeamento[c.boca??"seria"];
  for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2],lado=x<0?-1:1,o=olho[lado<0?0:1];
    if(y<boca.y-.050*sy||y>o.y+.048*sy||z<.049)continue;
    const orb=gauss(x,o.x,.033*sx)*gauss(y,o.y,.022*sy)*T.MathUtils.smoothstep(z,.048,.083);
    const abre=abertura*(c.olhos==="piscando"&&lado<0?.31:1);
    pos[i]+=orb*(x-o.x)*(wx-1)*.58;
    pos[i+1]+=orb*((y-o.y)*(wy*abre-1)*.73+(x-o.x)*inc*lado+levantar*sy);
    const b=gauss(x,0,.036*sx)*gauss(y,boca.y+.006*sy,.022*sy)*T.MathUtils.smoothstep(z,.052,.089);
    const canto=gauss(Math.abs(x),.022*sx,.014*sx);
    pos[i+1]+=b*(canto*sorriso*(c.boca==="canto"&&lado<0?.1:1)+Math.tanh((y-boca.y)/(.006*sy))*aberturaBoca*.45)*sy;
    if(c.tracos==="masculino")pos[i]+=.009*lado*sx*gauss(y,boca.y-.029*sy,.023*sy)*gauss(Math.abs(x),.043*sx,.024*sx);
    if(c.tracos==="feminino")pos[i+2]+=b*.0013*sy;
  }
}

export function detalhesBaseAvatarBlender(corpo:T.Mesh,c:Partial<AvatarConfig>, cenaLeve=false){
  const raiz=new T.Group(), geos=new Set<T.BufferGeometry>(), mats=new Set<T.Material>();
  raiz.name="Detalhes do mesmo avatar Blender";
  const dispose=()=>{geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());};
  // O avatar de repouso também tem olhos; a conta não precisa escolher um preset.
  const pos=corpo.geometry.getAttribute("position");
  if(pos.count<13380)return {raiz,dispose};
  const {olho,boca,topo,testa,orelhas,sx,sy,nuca}=marco(pos);
  const material=(cor:T.ColorRepresentation,opts:T.MeshStandardMaterialParameters={})=>{
    const m=new T.MeshStandardMaterial({color:cor,roughness:.68,...opts});mats.add(m);return m;
  };
  const mesh=(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>{
    const o=new T.Mesh(g,m);o.position.set(x,y,z);geos.add(g);raiz.add(o);return o;
  };
  const esfera=new T.SphereGeometry(1,20,12);
  const ovoid=(m:T.Material,x:number,y:number,z:number,rx:number,ry:number,rz:number)=>{
    const o=mesh(esfera,m,x,y,z);o.scale.set(rx,ry,rz);return o;
  };
  geos.add(esfera);
  const linha=(m:T.Material,pts:T.Vector3[],r:number)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(7,pts.length*2),r,7,false),m);

  function capacete(){
    const cargo=c.funcao??"engenheiro";
    const cor=CORES_CAPACETE[c.corCapacete??"funcao"]||FUNCOES[cargo].capacete;
    const casco=material(cor,{roughness:.36});
    const y=topo-.086*sy, z=(nuca+.092)*.47;
    const o=mesh(new T.SphereGeometry(1,cenaLeve?18:48,cenaLeve?9:26,0,Math.PI*2,0,Math.PI*.535),casco,0,y,z);
    o.scale.set(.104*sx,.105*sy,.115*sx);
    const aba=mesh(new T.CylinderGeometry(1,1,.007*sy,cenaLeve?18:48),casco,0,y-.003*sy,z+.011*sx);
    aba.scale.set(.113*sx,1,.129*sx);
    const reforco=ovoid(casco,0,y+.094*sy,z,.014*sx,.016*sy,.075*sx);reforco.name="Nervura do capacete";
  }
  if(cenaLeve){
    if(c.capacete)capacete();
    const escuro=material("#4c382d");
    for(const o of olho)ovoid(escuro,o.x,o.y,o.z+.003*sx,.006*sx,.003*sy,.003*sx);
    return {raiz,dispose};
  }
  const projecao=criarProjecaoCabeca(corpo.geometry,boca.y-.083*sy);
  const frente=v(0,0,-1);
  const projetar=(x:number,y:number,delta=.0007,fallback=.088)=>{
    return v(x,y,(projecao(v(x,y,.40),frente,.8)?.z??fallback)+delta);
  };
  const tocar=(g:T.BufferGeometry,m:T.Material)=>mesh(g,m);
  // Projected ellipse with submillimetre separation. Both makeup and eyes follow the edited surface.
  function disco(m:T.Material,x:number,y:number,w:number,h:number,delta=.0011,inclinacao=0,cor?:(r:number,ang:number)=>T.Color){
    const p:number[]=[],ix:number[]=[],C:number[]=[];
    const seg=32,aneis=4;
    for(let j=0;j<=aneis;j++)for(let i=0;i<=seg;i++){
      const a=i/seg*2*Math.PI,r=j/aneis,dx=Math.cos(a)*w*r,dy=Math.sin(a)*h*r+dx*inclinacao;
      p.push(...projetar(x+dx,y+dy,delta).toArray());
      if(cor)C.push(...cor(r,a).toArray());
      if(j<aneis&&i<seg){const q=j*(seg+1)+i;ix.push(q,q+seg+1,q+seg+2,q,q+seg+2,q+1);}
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));
    if(cor)g.setAttribute("color",new T.Float32BufferAttribute(C,3));
    g.setIndex(ix);g.computeVertexNormals();return tocar(g,m);
  }
  const corCabelo=new T.Color(CORES_CABELO[c.corCabelo??"castanho"]);
  const escuro=material("#271f20"),ouro=material("#c9a575",{metalness:.56,roughness:.35});
  const claro=material("#ece8df",{roughness:.36});
  {
    const alvoCor=new T.Color(CORES_OLHOS[c.corOlhos??"castanho"]);
    const globo=material("#fff",{vertexColors:true,side:T.DoubleSide,roughness:.34});
    const [wx,wy,inc]=escalaOlho[c.formatoOlhos??"normal"];
    const [abre,delta]=expressao[c.olhos??"normal"];
    const branco=new T.Color("#ded8d0"), canto=new T.Color("#a87368"),
      pupila=new T.Color("#100e0e"), limbo=alvoCor.clone().multiplyScalar(.31),
      reflexo=new T.Color("#dedbd1");
    const cor=new T.Color(), seg=48, faixas=20;
    for(const [i,p] of olho.entries()){
      const lado=i===0?-1:1;
      const piscou=c.olhos==="piscando"&&i===0;
      // O marco do Blender fica na pálpebra superior. O vão medido na base
      // está ~5 mm abaixo. Posiciona a córnea atrás da pálpebra, não sobre a pele.
      const x=p.x,y=p.y-.0052*sy*wy*(piscou?.68:1)+delta*.2*sy;
      const z=p.z-.0123*sy;
      const rx=.0135*sx*wx,ry=.0118*sy*wy*abre*(piscou?.54:1),rz=.0128*sy;
      const pp:number[]=[],cc:number[]=[],ix:number[]=[];
      for(let j=0;j<=faixas;j++)for(let k=0;k<=seg;k++){
        const ang=j/faixas*Math.PI*.55, t=k/seg*2*Math.PI;
        const radial=Math.sin(ang), cx=Math.cos(t)*radial, cy=Math.sin(t)*radial;
        const dx=cx*rx, dy=cy*ry;
        const irrX=dx/(.0055*sx),irrY=(dy-.0001*sy)/(.0055*sy);
        const r=Math.hypot(irrX,irrY),fibraAng=Math.atan2(irrY,irrX);
        cor.copy(branco).lerp(canto,.25*T.MathUtils.smoothstep(-cx*lado,.43,1));
        if(r<1.04){
          const fibra=.84+.17*Math.sin(23*fibraAng+7*r)**2+.11*Math.sin(39*fibraAng-12*r);
          cor.copy(alvoCor).multiplyScalar(fibra).lerp(limbo,T.MathUtils.smoothstep(r,.83,1));
          cor.lerp(pupila,1-T.MathUtils.smoothstep(r,.35,.45));
        }
        const brilho=piscou?0:Math.exp(-(((irrX+.33)/.17)**2+((irrY-.43)/.14)**2));
        cor.lerp(reflexo,.72*brilho);
        pp.push(x+dx,y+dy+dx*inc*.75*lado,z+rz*Math.cos(ang)-dx*.12*lado);
        cc.push(cor.r,cor.g,cor.b);
        if(j<faixas&&k<seg){
          const q=j*(seg+1)+k;
          ix.push(q,q+seg+1,q+seg+2,q,q+seg+2,q+1);
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(pp,3));
      g.setAttribute("color",new T.Float32BufferAttribute(cc,3));g.setIndex(ix);g.computeVertexNormals();
      tocar(g,globo).name=i===0?"Olho esquerdo":"Olho direito";
    }
  }
  {
    const tipo=c.sobrancelha??"natural";
    const fios:Mecha3d[]=[];
    const densidade=tipo==="fina"?110:tipo==="grossa"?215:170;
    const amostra=(n:number,semente:number)=>{
      const h=Math.sin((n+1)*73.479+semente*16.591)*17358.5453123;
      return h-Math.floor(h);
    };
    for(const [i,p] of olho.entries()){
      const lado=i===0?-1:1;
      const y=p.y+.0135*sy;
      const arc=tipo==="arqueada"?.0063:.0039;
      const volume=tipo==="grossa"?1.26:tipo==="fina"?.62:1;
      for(let j=0;j<densidade;j++){
        const t=(j+amostra(j,3+i)*.90)/densidade;
        const x=p.x+lado*(-.015+.038*t)*sx;
        const envelope=Math.pow(Math.sin(Math.PI*(.19+.8*t)),.65);
        const baseY=y+sy*(arc*Math.sin(Math.PI*t*.91)-.0030*t+
          .0044*volume*envelope*(amostra(j,14+i)-.50));
        const dx=lado*sx*(.0010+.0027*t)*(.65+.40*amostra(j,6));
        const dy=sy*(.0031*(1-t)-.0009*t)*volume*(.66+.45*amostra(j,27));
        fios.push({pontos:[projetar(x,baseY,.00021),projetar(x+dx*.42,baseY+dy*.58,.00038),projetar(x+dx,baseY+dy,.00023)],
          raio:(.000108+.000044*envelope)*sx,cor:corCabelo.clone().multiplyScalar(.58+.39*amostra(j,9))});
      }
    }
    tocar(malhaMechas(fios,3,4),material("#fff",{vertexColors:true,roughness:.79,side:T.DoubleSide})).name="Sobrancelhas | fios";
  }
  if(c.batom&&c.batom!=="nenhum"){
    const batom=material(BATONS[c.batom],{roughness:.42,side:T.DoubleSide});
    disco(batom,0,boca.y+.008*sy,.026*sx,.0073*sy,.0008);
  }
  if(c.boca==="aberta"||c.boca==="risada"){
    const interior=material("#381d20",{side:T.DoubleSide,roughness:.89});
    disco(interior,0,boca.y+.006*sy,.022*sx,(c.boca==="risada"?.0056:.0045)*sy,.0015);
    if(c.boca==="risada")disco(claro,0,boca.y+.008*sy,.015*sx,.00145*sy,.0021);
  }
  if(c.detalhe==="sardas"||c.detalhe==="pinta"){
    const tom=material("#85523a");
    const pontos=c.detalhe==="pinta"?[[.044,.021]]:[-1,1].flatMap(s=>Array.from({length:11},(_,i)=>[s*(.021+(i%6)*.0066),.030+(i%4)*.0046]));
    for(const [x,y] of pontos){const p=projetar(x*sx,boca.y+y*sy,.0005);const r=(c.detalhe==="pinta"?.0014:.00063)*sx;
      ovoid(tom,p.x,p.y,p.z,r,r*.86,r*.48);}
  }
  if(c.detalhe==="bochechas"){
    const rubor=material("#af514b",{side:T.DoubleSide,transparent:true,opacity:.22,depthWrite:false});
    for(const lado of [-1,1])disco(rubor,lado*.053*sx,boca.y+.038*sy,.013*sx,.009*sy,.0008,.1*lado);
  }
  if(c.barba&&c.barba!=="nenhuma")barba(c.barba);
  /**
   * Barba em fios: as raízes são sorteadas na própria pele do rosto (triângulos do corpo dentro da área do tipo
   * escolhido), cada fio sai inclinado da pele, cai com o peso e usa o mesmo shader do cabelo. A pele por baixo
   * escurece de leve, como a sombra dos pelos curtos, para não aparecer pele clara entre os fios.
   */
  function barba(tipo:string){
    const g=corpo.geometry,ix=g.getIndex();
    if(!ix)return;
    const bigode=tipo!=="costeleta";
    const queixo=["cavanhaque","cheia","rala"].includes(tipo), lados=tipo==="cheia"||tipo==="rala", costeleta=lados||tipo==="costeleta";
    // so(a,b,x): sobe de 0 a 1 entre a e b (ou desce, quando a > b).
    const so=(a:number,b:number,x:number)=>a<b?T.MathUtils.smoothstep(x,a,b):1-T.MathUtils.smoothstep(x,b,a);
    // Área da barba em medidas da cabeça de referência: dx para o lado, dy a partir da boca, dz para trás da boca.
    const area=(px:number,py:number,pz:number)=>{
      const dx=Math.abs(px)/sx,dy=(py-boca.y)/sy,dz=(pz-boca.z)/sx;
      if(dz<-.078||dy<-.078||dy>.07||dx>.075)return 0;
      if(dx<.027&&dy>-.011&&dy<.0072)return 0; // lábios
      let r=0;
      if(bigode&&tipo!=="costeleta")r=Math.max(r,(dy>.0072&&dy<.0195&&dx<.027-Math.max(0,dy-.016)*1.5?1:0),(dx>.022&&dx<.035&&dy>-.006&&dy<.016?1:0));
      if(queixo)r=Math.max(r,so(.032,.026,dx)*so(-.066,-.056,dy)*so(-.006,-.011,dy));
      if(lados){const topo=.016+.95*Math.max(0,dx-.034);r=Math.max(r,so(.015,.028,dx)*so(topo+.004,topo-.004,dy)*so(-.074,-.064,dy)*so(-.078,-.07,dz));}
      if(costeleta)r=Math.max(r,so(.054,.06,dx)*so(.062,.055,dy)*so(-.01,-.002,dy)*so(-.078,-.07,dz)*so(-.03,-.038,dz));
      return r;
    };
    const p=g.getAttribute("position"),a=new T.Vector3(),b=new T.Vector3(),cc=new T.Vector3(),n=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3();
    const comp=({cheia:.017,rala:.0045,cavanhaque:.012,bigode:.009,costeleta:.006} as Record<string,number>)[tipo]??.01;
    const densidade=({cheia:3.4e5,rala:1.6e5,cavanhaque:3e5,bigode:3e5,costeleta:2.4e5} as Record<string,number>)[tipo]??2e5;
    const base=corCabelo.clone().multiplyScalar(.72),fios:{pts:T.Vector3[];largura:number;cor:T.Color}[]=[];
    const ymin=boca.y-.09*sy,ymax=boca.y+.075*sy,baixo=v(0,-1,0),bracos=pesoBracoCorpoHumano();
    let sorteio=0;
    const rnd=()=>{const h=Math.sin(++sorteio*91.733+17.13)*43758.5453;return h-Math.floor(h);};
    for(let t=0;t<ix.count;t+=3){
      const i0=ix.getX(t),i1=ix.getX(t+1),i2=ix.getX(t+2);
      if(p.getY(i0)<ymin||p.getY(i0)>ymax)continue;
      // Braço erguido ao lado do rosto não é rosto: nada de pelos nele.
      if(bracos&&Math.max(bracos[i0],bracos[ix.getX(t+1)],bracos[ix.getX(t+2)])>.3)continue;
      a.fromBufferAttribute(p,i0);b.fromBufferAttribute(p,i1);cc.fromBufferAttribute(p,i2);
      const k=area((a.x+b.x+cc.x)/3,(a.y+b.y+cc.y)/3,(a.z+b.z+cc.z)/3);
      if(k<=0)continue;
      n.crossVectors(e1.subVectors(b,a),e2.subVectors(cc,a));
      const ar=n.length()/2;n.normalize();
      let quantos=ar*densidade*k;
      for(;quantos>0;quantos--){
        if(quantos<1&&rnd()>quantos)break;
        let u=rnd(),w=rnd();if(u+w>1){u=1-u;w=1-w;}
        const raiz=a.clone().addScaledVector(e1,u).addScaledVector(e2,w);
        const dx=raiz.x/sx,dy=(raiz.y-boca.y)/sy, lado=Math.sign(raiz.x)||1;
        const noBigode=dy>.006&&Math.abs(dx)<.036&&tipo!=="costeleta";
        const queixoAqui=Math.abs(dx)<.03&&dy<-.01;
        let l=comp*(noBigode?.55:queixoAqui?1.25:1)*(.7+.5*rnd());
        if(tipo==="cheia"&&dy<-.05)l*=1.2;
        // Direção: para baixo, saindo da pele; no bigode abre para os lados, no queixo avança um pouco.
        const dir=baixo.clone().addScaledVector(n,noBigode?.3:.42).add(v(noBigode?lado*.5:lado*.06,0,queixoAqui?.12:0)).normalize();
        const giro=(rnd()-.5)*.5,pts:T.Vector3[]=[];
        const solta=raiz.clone().addScaledVector(n,.00025);
        for(let j=0;j<=4;j++){
          const s=j/4;
          pts.push(solta.clone().addScaledVector(dir,l*s).addScaledVector(baixo,l*.28*s*s).addScaledVector(n,l*.12*Math.sin(Math.PI*s))
            .add(v(giro*l*.25*s*s,0,0)));
        }
        fios.push({pts,largura:(tipo==="rala"?.00016:.00022)*sx,cor:base.clone().multiplyScalar(.72+.5*rnd())});
      }
    }
    if(fios.length){
      const fg=geometriaFios(fios),fm=materialCabelo();
      mats.add(fm);mesh(fg,fm).name="Barba | fios";
    }
    // Sombra dos pelos na pele (cópia da cor, para não mexer na base compartilhada).
    const cor=g.getAttribute("color");
    if(cor){
      const nova=(cor as T.BufferAttribute).clone(),alvo=corCabelo.clone().multiplyScalar(.5);
      const forca=({cheia:.42,rala:.3,cavanhaque:.38,bigode:.38,costeleta:.34} as Record<string,number>)[tipo]??.5;
      for(let i=0;i<p.count;i++){
        const y=p.getY(i);if(y<ymin||y>ymax)continue;
        const x=p.getX(i),z=p.getZ(i),d=.004;
        const m=(area(x,y,z)*2+area(x+d,y,z)+area(x-d,y,z)+area(x,y+d,z)+area(x,y-d,z))/6*forca;
        if(m<=0)continue;
        nova.setXYZ(i,T.MathUtils.lerp(nova.getX(i),alvo.r*nova.getX(i)*2.2,m),T.MathUtils.lerp(nova.getY(i),alvo.g*nova.getY(i)*2.2,m),T.MathUtils.lerp(nova.getZ(i),alvo.b*nova.getZ(i)*2.2,m));
      }
      g.setAttribute("color",nova);
    }
  }

  if(c.capacete)capacete();
  if(c.acessorio==="oculos"||c.acessorio==="oculosSol"||c.acessorio==="oculosSeguranca"){
    const seguranca=c.acessorio==="oculosSeguranca",sol=c.acessorio==="oculosSol";
    const arma=material(seguranca?"#31434b":"#1c2026",{metalness:.2,roughness:.46});
    const vidro=material(sol?"#222e3e":seguranca?"#93bacb":"#89b8c0",{transparent:true,opacity:sol?.79:.23,depthWrite:false,roughness:.16});
    for(const [i,p] of olho.entries()){
      const lado=i===0?-1:1,w=(seguranca?.024:.018)*sx,h=(sol?.014:.013)*sy,y=p.y-.001*sy;
      const z=projetar(p.x,y).z+.025*sx;
      const a=mesh(new T.TorusGeometry(1,(sol?.0023:.0015)/.019,8,38),arma,p.x,y,z);a.scale.set(w,h,.019*sx);
      ovoid(vidro,p.x,y,z,w*.94,h*.91,.003*sx);
      const o=orelhas[i];linha(arma,[v(p.x+lado*w,y+.005*sy,z),v(o.x+lado*.009*sx,p.y+.007*sy,o.z+.043*sx),o.clone().add(v(lado*.004*sx,.025*sy,0))],.0014*sx);
    }
    const a=olho[0],b=olho[1], z=projetar(0,(a.y+b.y)/2).z+.014*sx,y=(a.y+b.y)/2;
    linha(arma,[v(a.x+.017*sx,y,z),v(0,y+.005*sy,z+.0018*sx),v(b.x-.017*sx,y,z)],.0015*sx);
  }
  for(const [i,o] of orelhas.entries()){
    const lado=i===0?-1:1;
    if(c.acessorio==="brinco"||c.enfeite==="perola")ovoid(c.enfeite==="perola"?claro:ouro,o.x,o.y-.014*sy,o.z+.008*sx,.004*sx,.004*sy,.003*sx);
    if(c.enfeite==="argola"){
      const aro=mesh(new T.TorusGeometry(.009*sx,.0015*sx,9,30),ouro,o.x,o.y-.019*sy,o.z+.006*sx);
      aro.rotation.y=lado*.38;
    }
    if(c.acessorio==="protetorAuricular"){
      ovoid(escuro,o.x+lado*.015*sx,o.y+.012*sy,o.z,.017*sx,.034*sy,.029*sx);
      const copo=material("#df9c2c");
      ovoid(copo,o.x+lado*.026*sx,o.y+.012*sy,o.z,.010*sx,.027*sy,.022*sx);
    }
  }
  if(c.acessorio==="protetorAuricular")
    linha(escuro,Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return v(.105*sx*Math.cos(t),topo-.122*sy+.132*sy*Math.sin(t),-.002);}),.005*sx);
  if(c.acessorio==="lapis"){
    const o=orelhas[1];linha(material("#e5a234"),[o.clone().add(v(.007,-.024,.006)),o.clone().add(v(.007,.025,.011)),o.clone().add(v(.008,.051,.014))],.0023*sx);
    ovoid(escuro,o.x+.008,o.y+.053,o.z+.014,.0023,.0026,.0023);
  }
  if(c.acessorio==="mascara"){
    const y=boca.y+.019*sy,z=projetar(0,y).z+.003;
    ovoid(claro,0,y,z,.058*sx,.037*sy,.026*sx);
    for(const [i,o] of orelhas.entries()){
      const lado=i===0?-1:1;linha(claro,[v(lado*.047*sx,y+.016*sy,z),o.clone().add(v(0,.013*sy,.002)),v(lado*.046*sx,y-.020*sy,z)],.0011*sx);
    }
  }
  if(c.acessorio==="radio"){
    const tamanho=topo/1.7491,radio=material("#232930");
    const x=-.101*tamanho,y=.923*tamanho,z=.120;
    mesh(new T.BoxGeometry(.049,.076,.026),radio,x,y,z);
    linha(radio,[v(x-.013,y+.035,z),v(x-.016,y+.074,z),v(x-.021,y+.098,z)],.0028);
    for(let i=0;i<3;i++)mesh(new T.BoxGeometry(.023,.0014,.0014),claro,x,y-(i+1)*.005,z+.013);
  }
  if(!c.capacete&&(c.enfeite==="tiara"||c.enfeite==="laco"||c.enfeite==="flor")){
    const fita=material("#a34b63");
    if(c.enfeite==="tiara")linha(fita,Array.from({length:16},(_,i)=>{
      const t=i/15*Math.PI;return v(.086*sx*Math.cos(t),topo-.082*sy+.088*sy*Math.sin(t),.004*sx);
    }),.0033*sx);
    else{
      const x=.047*sx,y=testa+.040*sy,z=projetar(x,y,.010).z;
      if(c.enfeite==="flor")for(let i=0;i<5;i++){
        const a=i/5*2*Math.PI;ovoid(fita,x+Math.cos(a)*.008*sx,y+Math.sin(a)*.008*sy,z,.006*sx,.007*sy,.004*sx);
      }
      else for(const lado of [-1,1]){const l=ovoid(fita,x+lado*.010*sx,y,z,.013*sx,.009*sy,.004*sx);l.rotation.z=lado*.29;}
      ovoid(ouro,x,y,z+.003,.0045*sx,.0045*sy,.003*sx);
    }
  }
  return {raiz,dispose};
}


/** Fios e penteados acompanham o escalpo do Blender; as guias não substituem a cabeça. */
export function encaixarCabeloAvatarBlender(corpo:T.Mesh,corte:string,cor:keyof typeof CORES_CABELO,pele?:T.ColorRepresentation, cenaLeve=false){
  if(corte==="careca")return null;
  const raiz=new T.Group(),g=corpo.geometry,pos=g.getAttribute("position"),med=marco(pos);
  const {topo,sx,sy,olho,nuca}=med;
  const centro=v(0,topo-.110*sy,-.035);
  const bracos=pesoBracoCorpoHumano();
  for(let i=0,soma=0,n=0;i<pos.count;i++){
    // As mãos erguidas acima da cabeça não contam: só o alto da cabeça.
    if(pos.getY(i)>topo-.075*sy&&!(bracos&&bracos[i]>.3)){soma+=pos.getZ(i);n++;if(n)centro.z=soma/n;}
  }
  const projecao=criarProjecaoCabeca(g,topo-.30*sy,bracos);
  const direcao=new T.Vector3();
  const segmentos=cenaLeve?24:40,aneis=cenaLeve?10:16,pontos:T.Vector3[]=[],diferenca=.0002;
  const rasteiro=corte==="raspado"||corte==="degrade",curto=rasteiro||corte==="curto";
  const curtoNatural=corte==="curto";
  const albedo:number[]=[], raizCor=new T.Color(CORES_CABELO[cor]), mistura=new T.Color();
  const peleCor=new T.Color(pele??"#ae8973");
  const longo=["longo","longoLiso","cachosLongos","trancas","dreads","chanel","rabo","mariaChiquinha","ondasLongas"].includes(corte);
  // Cabelo solto sem franja: o couro do penteado para na linha do cabelo, sem faixa na testa.
  const soltoSemFranja=["longo","ondasLongas","cachosLongos","chanel"].includes(corte);
  for(let i=0;i<=aneis;i++)for(let j=0;j<=segmentos;j++){
    const az=j/segmentos*Math.PI*2,f=Math.cos(az),s=Math.sin(az),l=Math.abs(s),u=i/aneis;
    const frente=Math.max(0,f),traseira=Math.max(0,-f);
    const franja=["franja","pixie","longoLiso"].includes(corte)?.24*gauss(s,-.20,.67)*frente:
      corte==="lateral"?.09*gauss(s,-.26,.52)*frente:0;
    const entradas=curtoNatural?frente*(.21*gauss(l,.60,.22)-.035*gauss(s,-.13,.22))+.030*Math.sin(az*13):0;
    const limite=1.48-(soltoSemFranja?.6:.28)*frente+(longo?.53:.43)*traseira-.20*l**5+franja-entradas;
    const t=.002+u*limite;
    direcao.set(Math.sin(t)*s,Math.cos(t),Math.sin(t)*f);
    const hit=projecao(centro.clone().addScaledVector(direcao,.30),direcao.clone().negate(),.43);
    const perfil=Math.sin(Math.PI*u)**1.2;
    const volume=corte==="topete"?.036*gauss(s,-.26,.50)*frente**2:corte==="moicano"?.037*gauss(s,0,.23):
      corte==="afro"?.029:corte==="undercut"?.031*gauss(s,0,.36)*(.7+.3*frente):
      corte==="lateral"?.011*gauss(s,-.20,.55):["cacheado","cachosLongos","ondulado","ondasLongas"].includes(corte)?.014:
      corte==="pixie"?.009:corte==="degrade"?.006*(1-l):rasteiro?.0006:.004;
    const irregular=["afro","cacheado","cachosLongos"].includes(corte)?.0027*Math.sin(az*23+23*u)*Math.sin(37*u):0;
    const base=curtoNatural?.0021*(1-T.MathUtils.smoothstep(u,.84,1)):(curto?.0022:.0045);
    pontos.push((hit??centro.clone().addScaledVector(direcao,.095)).addScaledVector(direcao,
      diferenca+base+(volume+irregular)*perfil));
    if(curtoNatural){
      mistura.copy(raizCor).multiplyScalar(.68+.08*Math.cos(az*9+u*16));
      mistura.lerp(peleCor,T.MathUtils.smoothstep(u,.89,1)*.965);
      albedo.push(mistura.r,mistura.g,mistura.b);
    }
  }
  const mat=new T.MeshStandardMaterial({color:curtoNatural?"#fff":CORES_CABELO[cor],vertexColors:curtoNatural,roughness:.82,side:T.DoubleSide});
  const casco=new T.BufferGeometry(),indices:number[]=[];
  casco.setAttribute("position",new T.Float32BufferAttribute(pontos.flatMap(v=>v.toArray()),3));
  for(let i=0;i<aneis;i++)for(let j=0;j<segmentos;j++){
    const k=i*(segmentos+1)+j,l=k+segmentos+1;indices.push(k,k+1,l,l,k+1,l+1);
  }
  if(curtoNatural)casco.setAttribute("color",new T.Float32BufferAttribute(albedo,3));
  casco.setIndex(indices);casco.computeVertexNormals();raiz.add(new T.Mesh(casco,mat));
  if(cenaLeve)return {raiz,dispose:()=>{casco.dispose();mat.dispose();}};
  const ponto=(u:number,ang:number,extra=0)=>{
    const y=T.MathUtils.clamp(u,0,1)*aneis,x=((ang/(Math.PI*2)%1+1)%1)*segmentos;
    const i=Math.min(aneis-1,Math.floor(y)),j=Math.floor(x),v=y-i,t=x-j,k=i*(segmentos+1)+j,l=k+segmentos+1;
    const p=pontos[k].clone().lerp(pontos[k+1],t).lerp(pontos[l].clone().lerp(pontos[l+1],t),v);
    if(extra)p.addScaledVector(p.clone().sub(centro).normalize(),extra);
    return p.toArray();
  };
  const raizY=(olho[0].y+olho[1].y)*.5-.0172*sy;
  const guias=criarComprimento(corte,new T.Color(CORES_CABELO[cor]),false).map(guia=>({
    ...guia,pontos:guia.pontos.map(p=>v(p.x*sx,p.y*sy+raizY,p.z*sx+(nuca+.0904))),raio:guia.raio*sx,
  }));
  // Corpo para o cabelo comprido pousar: ombros, costas e peito (braços ficam de fora, para a pose de braços erguidos).
  let colisao:((p:T.Vector3)=>T.Vector3|null)|undefined;
  const ixCorpo=g.getIndex();
  if(longo&&ixCorpo){
    const pa=pos.array as Float32Array,nor=normaisCorpo(pa,ixCorpo.array as ArrayLike<number>),C=.05,grade=new Map<number,number[]>();
    const limite=med.boca.y-.03*sy,folga=.017;
    const chave=(x:number,y:number,z:number)=>((Math.floor(x/C)+512)*1024+(Math.floor(y/C)+512))*1024+(Math.floor(z/C)+512);
    for(let i=0;i<pos.count;i++){
      if(bracos&&bracos[i]>.3)continue;
      if(pa[3*i+1]>limite+C)continue;
      const k=chave(pa[3*i],pa[3*i+1],pa[3*i+2]);(grade.get(k)??grade.set(k,[]).get(k)!).push(i);
    }
    const n=new T.Vector3();
    colisao=p=>{
      if(p.y>limite)return null;
      const cx=Math.floor(p.x/C),cy=Math.floor(p.y/C),cz=Math.floor(p.z/C);
      let maior=0;
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
        const lista=grade.get(((cx+a+512)*1024+(cy+b+512))*1024+(cz+c+512));if(!lista)continue;
        for(const i of lista){
          const dx=p.x-pa[3*i],dy=p.y-pa[3*i+1],dz=p.z-pa[3*i+2];
          if(dx*dx+dy*dy+dz*dz>C*C)continue;
          const d=dx*nor[3*i]+dy*nor[3*i+1]+dz*nor[3*i+2];
          // Só pele logo atrás do fio (não a do outro lado do tronco).
          if(d>=folga||d<-.035)continue;
          const falta=folga-d;if(falta>maior){maior=falta;n.set(nor[3*i],nor[3*i+1],nor[3*i+2]);}
        }
      }
      if(!maior)return null;
      p.addScaledVector(n,maior);return n;
    };
  }
  // Tranças, dreads e rabo também pousam no corpo: cada ponto da mecha segue o anterior e é empurrado para fora da pele.
  if(colisao)for(const guia of guias){
    // Passos curtos (a mecha não pode pular para dentro das costas entre um ponto e outro).
    const curva=new T.CatmullRomCurve3(guia.pontos.map(p=>p.clone())),n=Math.max(guia.pontos.length,Math.ceil(curva.getLength()/.01));
    const orig=curva.getSpacedPoints(n);guia.pontos.length=0;orig.forEach(p=>guia.pontos.push(p.clone()));
    // Em cima do ombro a mecha não escorrega para o lado: desce pelas costas (ou pela frente, se nasceu na frente).
    const lado=orig[0].z>centro.z?1:-1,passo=new T.Vector3();let ombro=false;
    for(let j=1;j<guia.pontos.length;j++){
      passo.subVectors(orig[j],orig[j-1]);
      if(ombro){const l=passo.length();passo.z+=lado*l*.8;passo.y=-Math.abs(passo.y)-l*.3;passo.setLength(l);}
      guia.pontos[j].copy(guia.pontos[j-1]).add(passo);
      const nn=colisao(guia.pontos[j]);if(nn&&nn.y>.45)ombro=true;
    }
  }
  const fios=cabeloRealista({ponto,corte,cor:CORES_CABELO[cor],grisalho:cor==="grisalho",guias,detalhe:false,curto:rasteiro,linhaNatural:curtoNatural,centro:centro.toArray(),colisao});
  // Cabelo comprido pousa nos ombros e nas costas: nenhum fio atravessa a pele.
  if(longo){
    const ix=g.getIndex();
    if(ix){const pa=g.getAttribute("position").array as Float32Array,fp=fios.geometria.getAttribute("position");
      afastarDaPele(fp.array as Float32Array,fp.count,pa,normaisCorpo(pa,ix.array as ArrayLike<number>),.003,.04,med.boca.y-.03*sy,pesoBracoCorpoHumano()??undefined);fp.needsUpdate=true;}
  }
  raiz.add(new T.Mesh(fios.geometria,fios.material));
  return {raiz,dispose:()=>{casco.dispose();mat.dispose();fios.geometria.dispose();fios.material.dispose();}};
}
