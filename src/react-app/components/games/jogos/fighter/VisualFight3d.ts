import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { ArenaFight, EstadoFight, Lutador } from "@/react-app/utils/games/arenaFighter";
import { CLIMAS_FIGHT, TAM_CLIMA_FIGHT, pixelsClimaFight, deslocamentoFight, pixelsChaoFight, pixelsFachoFight, TAM_FACHO_FIGHT, pixelsSombraFight, TAM_SOMBRA_FIGHT } from "./luzFight";
import { CORES_JOGADORES } from "../../central/sprites";

const TEMAS = {
  vulcao: { fundo: 0x231016, rocha: 0x40343c, metal: 0x655155, luz: 0xff833f, aro: 0xffa053, ceu: 0xffbd96 },
  glaciar: { fundo: 0x10283d, rocha: 0x4c718a, metal: 0x8cbbd1, luz: 0x79dbff, aro: 0xbceaff, ceu: 0xbbeeff },
  industria: { fundo: 0x141d2c, rocha: 0x384555, metal: 0x64748b, luz: 0xffbc55, aro: 0xf8cf76, ceu: 0xc1dcff },
};
const ELEM = { brasa: 0xff7942, folha: 0x9def70, mar: 0x77dfff };
const X = 4.8, Z = 4.1, Y = 5.4;
const TAU = Math.PI * 2;

export function criarVisualFight3d(caixa: HTMLElement, arena: ArenaFight, jogadores: number) {
  const render=criarNordRender({antialias:true,powerPreference:"low-power",sombras:false,exposicao:1.25,orcamentoPixels:1_130_000,escalaMaxima:1.5});
  if(!render)return null;
  const nord=render,tela=nord.tela;
  tela.style.cssText = "position:absolute;inset:0;margin:auto;pointer-events:none;border-radius:12px;display:none";
  tela.setAttribute("aria-hidden", "true");
  caixa.prepend(tela);
  const t = TEMAS[arena];
  const cena = new T.Scene();
  cena.background = new T.Color(t.fundo);
  const clima=CLIMAS_FIGHT[arena];
  cena.fog = new T.FogExp2(t.fundo, clima.nevoa);
  const camera = new T.OrthographicCamera(-7,7,5,-5,.1,75);
  camera.position.set(0,12,16);
  camera.lookAt(0,0,.15);
  const hemi = new T.HemisphereLight(clima.ceu,clima.terra,1.65);
  const chave = new T.DirectionalLight(clima.chave,clima.principal);
  const recorte = new T.DirectionalLight(clima.recorte,clima.contraluz);
  chave.position.set(-5,9,6);
  recorte.position.set(2,5,-7);
  cena.add(hemi,chave,recorte);

  const geometria = new Set<T.BufferGeometry>();
  const materiais = new Set<T.Material>();
  const g = <G extends T.BufferGeometry>(objeto: G) => { geometria.add(objeto); return objeto; };
  const material = (color: T.ColorRepresentation, metalness = .13, roughness = .56, emissiveIntensity = 0) => {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness, emissive: color, emissiveIntensity });
    materiais.add(m); return m;
  };
  const basico = (color: number, opacity = 1) => {
    const m = new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, side: T.DoubleSide });
    materiais.add(m); return m;
  };
  const grupo = (pai: T.Object3D,x=0,y=0,z=0) => {
    const o = new T.Group(); o.position.set(x,y,z); pai.add(o); return o;
  };
  function malha(pai: T.Object3D, geo: T.BufferGeometry, mat: T.Material,
    x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) {
    const m = new T.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); pai.add(m); return m;
  }
  const box = g(new T.BoxGeometry(1,1,1));
  const esfera = g(new T.SphereGeometry(1,16,12));
  const faceta = g(new T.IcosahedronGeometry(1,0));
  const cilindro = g(new T.CylinderGeometry(.5,.5,1,12));
  const capsula = g(new T.CapsuleGeometry(.5,.48,5,10));
  const disco = g(new T.CircleGeometry(1,28));
  const aro = g(new T.TorusGeometry(1,.037,6,30));
  function placa(forma: [number,number][], espessura: number, bevel: number) {
    const s = new T.Shape();
    s.moveTo(...forma[0]); for (const p of forma.slice(1)) s.lineTo(...p); s.closePath();
    return g(new T.ExtrudeGeometry(s,{ depth:espessura, bevelEnabled:true, bevelSegments:2, steps:1,
      bevelThickness:bevel, bevelSize:bevel, curveSegments:1 })).translate(0,0,-espessura/2);
  }
  const peito = placa([[-.25,.15],[-.16,.24],[.16,.24],[.25,.15],[.2,-.12],[.10,-.20],[-.10,-.20],[-.2,-.12]],.23,.035);
  const visor = placa([[-.19,.05],[.15,.05],[.20,.0],[.13,-.042],[-.14,-.05],[-.20,-.009]],.02,.013);
  const pedra = material(t.rocha,.22,.8), liga = material(t.metal,.5,.44), piso = material(t.rocha,.23,.49);
  const canal = material(t.luz,.24,.38,.68), luz = material(t.aro,.25,.32,1.0);
  const carvao = material(0x15212b,.25,.63);
  const painel = material(new T.Color(t.rocha).lerp(new T.Color(t.metal),.23),.35,.58);
  const fenda = material(t.aro,.08,.44,.42);
  const escuro = material(0x0f1724,.28,.53), junta = material(0x243446,.15,.76);
  const sombra = basico(0x050a12,.42);
  const energia = [material(ELEM.brasa,.13,.3,1.05),material(ELEM.folha,.13,.3,1.05),material(ELEM.mar,.13,.3,1.05)];

  // Palco: os limites externos coincidem com o ring-out da simulação.
  malha(cena,box,pedra,0,-.57,0,10.37,1.07,7.79);
  malha(cena,box,liga,0,-.16,0,10.36,.23,7.78);
  malha(cena,box,piso,0,-.073,0,10.25,.145,7.67);
  for (const z of [-3.81,3.81]) {
    malha(cena,box,canal,0,-.025,z,10.22,.05,.055);
    for (let x=-4.7;x<=4.8;x+=1.88) {
      malha(cena,box,liga,x,-.4,z,1.11,.42,.12);
      malha(cena,box,carvao,x,-.4,z*1.013,.82,.24,.10);
      malha(cena,box,canal,x,-.39,z*1.03,.45,.055,.05);
    }
  }
  for (const x of [-5.1,5.1]) malha(cena,box,canal,x,-.025,0,.055,.05,7.6);
  for (let z=-3;z<=3;z+=1.5) {
    malha(cena,box,liga,0,.001,z,10.1,.008,.018);
    for (const x of [-3.9,3.9]) malha(cena,box,liga,x,.002,z+.24,.68,.008,.034);
  }
  for (const x of [-4.76,4.76]) for (let z=-2.85;z<=2.9;z+=1.15) {
    malha(cena,box,painel,x,.002,z,.54,.012,.93);
    for(const lado of [-1,1]){
      malha(cena,cilindro,liga,x+lado*.162,.015,z+.32,.068,.023,.068);
      malha(cena,box,fenda,x+lado*.09,.014,z-.30,.044,.016,.18).rotation.y=.5;
    }
  }
  for (const tam of [.68,1.31,2.34]) {
    const anel = malha(cena,aro,liga,0,.006,0,tam,tam,1);
    anel.rotation.x = -Math.PI/2;
  }
  malha(cena,faceta,canal,0,.015,0,.30,.017,.30);
  for (let i=0;i<12;i++) {
    const a = i*TAU/12;
    malha(cena,box,canal,2.34*Math.cos(a),.014,2.34*Math.sin(a),.065,.012,.065);
  }

  // Cenários com geometria própria, fora da área útil: não simulam colisões.
  const fundo = grupo(cena);
  // O plano de suporte recebe máscara de névoa própria abaixo, sem o antigo retângulo sólido.
  for (let i=0;i<11;i++) {
    const x = (i-5)*2.1;
    const h = 1.4 + ((i*7)%8)*.31;
    if (arena==="industria") {
      malha(fundo,box,carvao,x,h*.25-1.0,-7.5,h*.5,h,1.15);
      malha(fundo,cilindro,liga,x,h*.42-1,-7.45,.19,h*1.43,.19);
      malha(fundo,box,canal,x,h*.65-1,-6.84,.15,.09,.08);
      malha(fundo,box,liga,x,-.05,-6.8,1.2,.07,.2).rotation.z = -.7;
    } else {
      malha(fundo,faceta,i%3===1?liga:pedra,x,h*.22-1.35,-7.8+(i%3)*.25,.94,h,1.0).rotation.z=(i%3-1)*.23;
      if (i%2===0) malha(fundo,faceta,arena==="glaciar"?liga:canal,x+.43,-.9,-6.5,.34,arena==="glaciar"?h*.64:.17,.47).rotation.z=.28;
    }
  }
  for (const lado of [-1,1]) {
    const coluna = grupo(fundo,lado*5.45,-1.2,-4.6);
    malha(coluna,box,pedra,0,.36,0,.66,2.1,.73);
    malha(coluna,box,liga,0,1.5,0,.83,.19,.9);
    malha(coluna,box,canal,0,.73,.37,.17,.91,.046);
    malha(coluna,faceta,luz,0,1.79,0,.23,.39,.23);
  }

  for (let i=0;i<14;i++) {
    const lado=i%2===0?-1:1;
    const x=lado*(5.8+(i%4)*.49), z=(i-6.5)*.86;
    if(arena==="vulcao") {
      const corte=malha(fundo,box,fenda,x,-1.79,z,.074,.018,.90+(i%4)*.26);
      corte.rotation.y=lado*(.35+(i%3)*.16);
      malha(fundo,faceta,pedra,x+lado*.36,-1.65,z,.40,.22,.27);
    } else if(arena==="glaciar") {
      malha(fundo,faceta,i%3===0?luz:liga,x,-1.51,z,.18+(i%4)*.035,.34+(i%4)*.1,.21).rotation.z=lado*.16;
    } else {
      malha(fundo,box,carvao,x,-1.77,z,.46,.16,.73);
      malha(fundo,box,luz,x,-1.675,z,.33,.018,.075);
    }
  }

  // Agrupa a arquitetura estática por material sem fundir as partes animadas.
  cena.updateMatrixWorld(true);
  const lotes = new Map<T.Material, T.Mesh[]>();
  cena.traverse(obj => {
    if (!(obj instanceof T.Mesh) || Array.isArray(obj.material)) return;
    const material = obj.material as T.Material;
    const lote = lotes.get(material) ?? [];
    lote.push(obj);
    lotes.set(material,lote);
  });
  for (const [mat,meshes] of lotes) {
    if(meshes.length<2) continue;
    const partes=meshes.map(m=>{
      const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
      return geo.applyMatrix4(m.matrixWorld);
    });
    const unida=mergeGeometries(partes);
    for(const parte of partes) parte.dispose();
    if(!unida) continue;
    for(const m of meshes) m.removeFromParent();
    cena.add(new T.Mesh(g(unida),mat));
  }

  // Paisagem em três planos atrás da arquitetura. Parallax óptico sem alterar câmera ou hitbox.
  const texturas:T.DataTexture[]=[],camadas:T.Mesh[]=[];
  const fundoQuadro=g(new T.PlaneGeometry(1,1));
  function texturaProcedural(px:Uint8Array,w:number,h:number){
    const tex=new T.DataTexture(px,w,h,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;texturas.push(tex);return tex;
  }
  const suporteMat=new T.MeshBasicMaterial({map:texturaProcedural(pixelsChaoFight(arena),...TAM_CLIMA_FIGHT),transparent:true,depthWrite:false,fog:false,toneMapped:false});materiais.add(suporteMat);
  // Mesma cota de apoio das decorações; a névoa faz desaparecer o retângulo distante.
  const suporte=malha(cena,fundoQuadro,suporteMat,0,-1.82,-1.6,27,22,1);suporte.rotation.x=-Math.PI/2;suporte.renderOrder=-2;
  const contatoMat=new T.MeshBasicMaterial({map:texturaProcedural(pixelsSombraFight(),TAM_SOMBRA_FIGHT,TAM_SOMBRA_FIGHT),transparent:true,depthWrite:false,fog:false,toneMapped:false});materiais.add(contatoMat);
  const contato=(x:number,z:number,sx:number,sz:number)=>{const m=malha(cena,fundoQuadro,contatoMat,x,-1.81,z,sx,sz,1);m.rotation.x=-Math.PI/2;m.renderOrder=-1;};
  contato(0,0,13,10);
  for(const lado of [-1,1])contato(lado*5.45,-4.6,1.7,1.6);
  for(let i=0;i<11;i++)contato((i-5)*2.1,-7.5,2.6,1.9);
  for(let i=0;i<14;i++){const lado=i%2===0?-1:1;contato(lado*(5.8+(i%4)*.49),(i-6.5)*.86,.97,.83);}
  const fachoMat=new T.MeshBasicMaterial({map:texturaProcedural(pixelsFachoFight(arena),TAM_FACHO_FIGHT,TAM_FACHO_FIGHT),transparent:true,depthWrite:false,fog:false,toneMapped:false});materiais.add(fachoMat);
  const facho=malha(cena,fundoQuadro,fachoMat,0,.004,0,10.1,7.5,1);facho.rotation.x=-Math.PI/2;facho.renderOrder=-1;
  const visada=new T.Vector3();camera.getWorldDirection(visada);
  for(const i of [0,1,2] as const){
    const tex=texturaProcedural(pixelsClimaFight(arena,i),...TAM_CLIMA_FIGHT);
    const m=new T.MeshBasicMaterial({map:tex,alphaTest:i===0?0:.3,depthWrite:true,fog:false,toneMapped:false});materiais.add(m);
    const obj=new T.Mesh(fundoQuadro,m);obj.quaternion.copy(camera.quaternion);obj.position.copy(camera.position).addScaledVector(visada,53-i*5);obj.scale.set(40,24,1);obj.renderOrder=-5+i;cena.add(obj);camadas.push(obj);
  }

  function lutador(i: number) {
    const cor = new T.Color(CORES_JOGADORES[i % CORES_JOGADORES.length]);
    const armadura = material(cor,.37,.39);
    const borda = material(cor.clone().lerp(new T.Color("#f5f8fa"),.59),.47,.37);
    const led = energia[i%energia.length];
    const raiz=grupo(cena);
    const corpo=grupo(raiz,0,.93,0), cabeca=grupo(corpo,0,.46,0);
    malha(corpo,capsula,junta,0,-.09,0,.39,.30,.27);
    malha(corpo,peito,armadura,0,.08,0,1,1,1);
    malha(corpo,peito,escuro,0,-.15,.012,.74,.34,1);
    malha(corpo,faceta,led,0,.09,.166,.081,.089,.052);
    for (const lado of [-1,1]) {
      malha(corpo,box,borda,lado*.17,.004,.163,.055,.12,.027).rotation.z=lado*-.35;
      malha(corpo,box,liga,lado*.17,-.19,0,.12,.10,.23);
    }
    malha(cabeca,esfera,armadura,0,.014,0,.235,.231,.215);
    malha(cabeca,esfera,escuro,0,-.055,.105,.211,.142,.138);
    malha(cabeca,visor,led,0,-.016,.213);
    malha(cabeca,faceta,borda,0,.224,.01,.064,.047,.18);
    for (const lado of [-1,1]) malha(cabeca,esfera,borda,lado*.222,-.03,-.015,.037,.089,.094);
    const bracos = [-1,1].map(lado=>{
      const ombro=grupo(corpo,lado*.30,.17,0);
      malha(ombro,esfera,armadura,lado*.018,-.012,.002,.137,.144,.158);
      malha(ombro,capsula,junta,0,-.149,0,.133,.174,.136);
      const cotovelo=grupo(ombro,0,-.245,0);
      malha(cotovelo,esfera,escuro,0,0,0,.081,.079,.081);
      malha(cotovelo,capsula,armadura,0,-.097,0,.145,.137,.154);
      malha(cotovelo,box,borda,0,-.107,.071,.113,.098,.039);
      malha(cotovelo,esfera,escuro,0,-.218,.009,.083,.092,.086);
      return { ombro,cotovelo };
    });
    const pernas = [-1,1].map(lado=>{
      const quadril=grupo(raiz,lado*.125,.72,0);
      malha(quadril,capsula,armadura,0,-.156,0,.181,.22,.189);
      const joelho=grupo(quadril,0,-.314,0);
      malha(joelho,esfera,borda,0,-.002,.049,.090,.085,.089);
      malha(joelho,capsula,armadura,0,-.127,.005,.164,.163,.167);
      malha(joelho,esfera,escuro,0,-.313,.066,.103,.097,.163);
      malha(joelho,box,borda,0,-.337,.074,.159,.064,.228);
      return { quadril,joelho };
    });
    const chao=malha(cena,disco,sombra,0,.015,0,.37,.25,1); chao.rotation.x=-Math.PI/2;
    const circulo=malha(cena,aro,led,0,.031,0,.355,.355,.63); circulo.rotation.x=-Math.PI/2;
    const forma=malha(raiz,aro,led,0,1.39,0,.51,.51,.9); forma.rotation.x=-Math.PI/2;
    const ecoMat=basico(ELEM[["brasa","folha","mar"][i%3] as keyof typeof ELEM],.5);
    const eco=malha(cena,aro,ecoMat,0,.045,0); eco.rotation.x=-Math.PI/2; eco.visible=false;
    return { raiz,corpo,cabeca,bracos,pernas,chao,circulo,forma,eco,ecoMat,direcao:i%2?1:-1,vel:0,pulo:0 };
  }
  const atores = Array.from({length:jogadores},(_,i)=>lutador(i));
  const orbes = Array.from({length:3},()=>grupo(cena));
  const projeteis = Array.from({length:24},()=>grupo(cena));
  for (const o of orbes) {
    malha(o,faceta,luz,0,0,0,.105,.17,.105);
    const a=malha(o,aro,canal,0,0,0,.19,.19,.5); a.rotation.x=Math.PI/2;
  }
  for (const o of projeteis) {
    malha(o,esfera,luz,0,0,0,.16,.10,.10);
    malha(o,faceta,canal,-.16,0,0,.23,.052,.054);
  }
  const pontos = atores.map(()=>({x:0,y:0}));
  const proj = new T.Vector3();
  let w=1,h=1;
  function redimensionar(largura: number, altura: number) {
    w=largura; h=altura;
    const aspecto=w/h;
    const metade=Math.max(4.8,6.20/aspecto);
    camera.left=-metade*aspecto; camera.right=metade*aspecto;
    camera.top=metade; camera.bottom=-metade;
    camera.updateProjectionMatrix();
    for(const obj of camadas)obj.scale.set((camera.right-camera.left)*1.18,(camera.top-camera.bottom)*1.06,1);
    // Limite de resolução evita renderizar 3–4× mais pixels em aparelhos de alta densidade.
    tela.style.width=w+"px";tela.style.height=h+"px";if(!nord.contextoPerdido())nord.ajustar(w,h);
  }
  const lerp=T.MathUtils.lerp;
  function atualizarAtor(p: Lutador, anterior: Lutador | undefined, alpha: number, tick: number) {
    const o=atores[p.id]; if (!o) return;
    o.raiz.visible=!p.fora;
    o.chao.visible=!p.fora;
    o.circulo.visible=!p.fora;
    if(p.fora) { o.eco.visible=false; return; }
    const a=anterior&&!anterior.fora?anterior:p;
    const x=lerp(a.x,p.x,alpha)*X, z=lerp(a.z,p.z,alpha)*Z, y=lerp(a.y,p.y,alpha)*Y;
    o.raiz.position.set(x,y,z); o.chao.position.set(x,.016,z); o.circulo.position.set(x,.03,z);
    o.chao.scale.set(.37+y*.12,.25+y*.07,1);
    if(Math.abs(p.vx)>.00018) o.direcao=p.vx>0?1:-1;
    const virar=T.MathUtils.clamp(o.direcao*.63-o.raiz.rotation.y,-.22,.22);
    o.raiz.rotation.y += virar;
    o.vel=lerp(o.vel,Math.min(1,Math.hypot(p.vx,p.vz)/.00165),.22);
    o.pulo=lerp(o.pulo,Math.min(1,y*2.4),.24);
    const t=tick/60, passo=t*TAU*2.2+p.id*.7;
    const forte = p.transformAte>0;
    const golpe = Math.max(0,Math.min(24,p.ataqueAte-tick));
    const pulso = golpe>0?Math.pow(Math.sin(Math.PI*golpe/24),1.45):0;
    o.eco.visible=golpe>14&&golpe<24;
    if(o.eco.visible){const k=1-(golpe-14)/10; o.eco.position.set(x,.047,z); o.eco.scale.setScalar(.32+k*.44); o.ecoMat.opacity=(1-k)*.58;}
    const marcha=o.vel*(1-o.pulo);
    o.corpo.position.y=.92+.024*Math.sin(passo*2)*marcha+.010*Math.sin(t*4+p.id);
    o.corpo.rotation.set(.07*marcha, .18*pulso*o.direcao, .035*Math.sin(passo)*marcha);
    o.cabeca.rotation.y=.12*o.direcao+.025*Math.sin(t*2);
    o.raiz.scale.setScalar(forte?1.16+.018*Math.sin(t*13):1);
    o.bracos.forEach(({ombro,cotovelo},i)=>{
      const swing=Math.sin(passo+i*Math.PI)*marcha;
      const acao=i===1?pulso:0;
      ombro.rotation.set(.36*swing-.46*o.pulo-1.19*acao, .12*acao, (i===0?-1:1)*(.21+.29*o.pulo+.32*acao));
      cotovelo.rotation.x=-.31-.22*marcha-.46*o.pulo+.21*acao;
    });
    o.pernas.forEach(({quadril,joelho},i)=>{
      const onda=Math.sin(passo+i*Math.PI);
      quadril.rotation.x=.59*onda*marcha-.43*o.pulo*(i===0?1:.55);
      joelho.rotation.x=Math.max(0,-onda)*.58*marcha+.67*o.pulo;
    });
    o.forma.visible=forte;
    o.forma.rotation.z=t*2.6;
    if(forte) o.forma.scale.setScalar(.49+.038*Math.sin(t*14));
    proj.set(x,y+1.82*(forte?1.16:1),z).project(camera);
    pontos[p.id].x=(proj.x+1)*.5*w; pontos[p.id].y=(1-proj.y)*.5*h;
  }
  function desenhar(estado: EstadoFight, anterior: EstadoFight|null, alpha: number,dt:number) {
    if(nord.contextoPerdido()){tela.style.display="none";return null;}
    nord.ajustar(w,h,dt*1000);
    const tick=lerp(anterior?.passo??estado.passo,estado.passo,alpha);
    const posicoes=estado.jogadores.filter(p=>!p.fora).map(p=>p.x);
    camadas[1].position.x=deslocamentoFight(posicoes,1);camadas[2].position.x=deslocamentoFight(posicoes,2);
    for (const p of estado.jogadores) atualizarAtor(p,anterior?.jogadores[p.id],alpha,tick);
    orbes.forEach((o,i)=>{const p=estado.orbes[i]; o.visible=!!p;
      if(p) { o.position.set(p.x*X,.26+.075*Math.sin(tick*.075+i),p.z*Z); o.rotation.y=tick*.032; }});
    projeteis.forEach((o,i)=>{const p=estado.projeteis[i]; o.visible=!!p;
      if(p) { o.position.set((p.x-p.vx*(1-alpha))*X,p.y*Y,(p.z-p.vz*(1-alpha))*Z); o.rotation.y=p.vx>0?0:Math.PI; }});
    const ok=nord.desenhar(cena,camera);tela.style.display=ok?"":"none";return ok?pontos:null;
  }
  function destruir() {
    for (const tex of texturas) tex.dispose();
    for (const geo of geometria) geo.dispose();
    for (const mat of materiais) mat.dispose();
    nord.destruir();
  }
  return { desenhar, redimensionar, destruir };
}
