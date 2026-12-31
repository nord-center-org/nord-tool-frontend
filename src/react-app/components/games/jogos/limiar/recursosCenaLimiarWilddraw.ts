import * as T from "three";
import { PALETA_LIMIAR } from "./paletaLimiarWilddraw";
import { LARGURA_LIMIAR as W, ALTURA_LIMIAR as H, type EstadoLimiar, type BiomaLimiar } from "@/react-app/utils/games/limiar";
import { criarAvatarArqueiroWilddraw } from "./avatarArqueiroWilddraw";
import { criarModeloFamiliarPermanenteWilddraw, idVisualFamiliarPermanente } from "./modelosFamiliaresPermanentesWilddraw";
import { type ArmaFantasiaWilddraw } from "./catalogoArmasFantasiaWilddraw";
import { criarArmaJogavelWilddraw } from "./armaJogavelWilddraw";
import { criarArcoDePersonagemWilddraw } from "./arcoDePersonagemWilddraw";
import { equipamentosDoAvatarWilddraw, aprimoramentosDoAvatarWilddraw } from "./equipamentoVisualAvatarWilddraw";
import { type ControleLocomocaoPartidaWilddraw } from "./locomocaoPartidaWilddraw";
import { criarReacaoAvatarWilddraw } from "./reacoesAvatarWilddraw";
import { criarQuedaAvatarWilddraw } from "./quedaAvatarWilddraw";
import { lerCameraWilddraw } from "./preferenciaCameraWilddraw";
import { type LimitesVista, vistaWilddraw } from "./enquadramentoWilddraw";
import { TRANSFORMACAO_WILDDRAW, type MapaPartidaWilddraw } from "./mapaPartidaWilddraw";
import { configurarRenderCartoonWilddraw } from "./direcaoArteWilddraw";
import { elevacaoSentinelaWilddraw, fundacaoTorreSentinelaWilddraw, criarTorreSentinelaWilddraw, criarRuinaSentinelaWilddraw } from "./torreSentinelaWilddraw";
import { sincronizarLoteWilddraw } from "./sincronizarLoteWilddraw";
import { type KitBiomaWilddraw, montarChaoWilddraw, montarComPecasDoBlender, lerKitDoBlender } from "./cenaBiomaWilddraw";
import { type MaterialJardimMapas, adaptarMaterialJardimWilddraw, criarMapasJardimWilddraw, aplicarMaterialJardimWilddraw } from "./materiaisWilddraw/materialJardimWilddraw";
import { HORARIOS_WILDDRAW, horarioCapituloWilddraw } from "./iluminacaoCapituloWilddraw";
import { montarCampoWilddraw } from "./cenaCampoWilddraw";
import { BIOMAS_WILDDRAW } from "./catalogoBiomasWilddraw";
import { arteOfflineWilddraw } from "./recursosOfflineWilddraw";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { criarFilaVfxFlechaWilddraw } from "./vfxWilddraw/filaVfxFlechaWilddraw";
import { criarFilaVfxMeteoroWilddraw } from "./vfxWilddraw/filaVfxMeteoroWilddraw";
import { criarVfxFlechaEffekseerWilddraw } from "./vfxWilddraw/vfxFlechaEffekseerWilddraw";
import { criarInterpoladorCombateWilddraw } from "./animacaoCombateWilddraw";
import { cacheTrajetosSentinelaWilddraw } from "./trajetoSentinelaWilddraw";
import { criarMobsPartidaWilddraw } from "./mobsPartidaWilddraw";
import { type AvatarConfig } from "../../../../utils/avatar";
import {criarLotesCenaLimiarWilddraw} from './lotesCenaLimiarWilddraw';
export function criarRecursosCenaLimiarWilddraw(palco:HTMLElement, hud:HTMLCanvasElement, bioma:BiomaLimiar, cores:readonly string[], atualizarArte?:()=>void, zoomPrevia=1, avatares?:readonly AvatarConfig[], fitMapa=false){
let gl:T.WebGLRenderer; try{gl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}catch{return null;}
const tela=gl.domElement; tela.setAttribute("aria-hidden","true"); tela.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden"; palco.insertBefore(tela,hud);
let p=PALETA_LIMIAR[bioma];
const cena=new T.Scene(),cam=new T.OrthographicCamera(0,W,0,-H,.1,50);
cam.position.set(W/2,-H/2-25,24);
cam.lookAt(W/2,-H/2,0);
cam.updateMatrixWorld();
cena.background=new T.Color(p.preto);
const arqueiros=new Map<number,ReturnType<typeof criarAvatarArqueiroWilddraw>>();
const permanentes=new Map<number,{chave:string;modelo:NonNullable<ReturnType<typeof criarModeloFamiliarPermanenteWilddraw>>}>();
function familiarPermanente(j:EstadoLimiar["jogadores"][number]){
    const v=j.familiarPermanenteV1,id=idVisualFamiliarPermanente(v?.id);
    if(!v||!id)return undefined;
    const chave=id+":"+String(v.equipamento??""),ant=permanentes.get(j.id);
    if(ant?.chave===chave)return ant.modelo;
    ant?.modelo.destruir();permanentes.delete(j.id);
    const modelo=criarModeloFamiliarPermanenteWilddraw(id,v.equipamento);if(!modelo)return undefined;
    modelo.grupo.visible=false;cena.add(modelo.grupo);permanentes.set(j.id,{chave,modelo});return modelo;
  }
const armasPorJogador=new Map<number,{tipo:ArmaFantasiaWilddraw;modelo:ReturnType<typeof criarArmaJogavelWilddraw>}>();
function armaDoJogador(id:number,tipo:ArmaFantasiaWilddraw,ator:ReturnType<typeof criarAvatarArqueiroWilddraw>){let arma=armasPorJogador.get(id);if(!arma||arma.tipo!==tipo){arma?.modelo.destruir();const modelo=criarArmaJogavelWilddraw(tipo);ator.grupo.add(modelo.grupo);arma={tipo,modelo};armasPorJogador.set(id,arma);}return arma.modelo;}
const arcosPorJogador=new Map<number,{id?:string;arco:ReturnType<typeof criarArcoDePersonagemWilddraw>}>();
const arcoDoJogador=(id:number,ator:ReturnType<typeof criarAvatarArqueiroWilddraw>,reserva=false)=>{const slot=reserva?"armaReserva":"arco",visual=equipamentosDoAvatarWilddraw(avatares?.[id])?.[slot];let atual=arcosPorJogador.get(id);if(!atual||atual.id!==visual){atual?.arco.destruir();const arco=criarArcoDePersonagemWilddraw(visual,aprimoramentosDoAvatarWilddraw(avatares?.[id])[slot]);ator.grupo.add(arco.grupo);atual={id:visual,arco};arcosPorJogador.set(id,atual);}return atual.arco;};
const movimentos=new Map<number,ControleLocomocaoPartidaWilddraw>(),reacoes=new Map<number,ReturnType<typeof criarReacaoAvatarWilddraw>>(),quedas=new Map<number,ReturnType<typeof criarQuedaAvatarWilddraw>>(); let tempoMovimento:number|undefined;
const arqueiro=(id:number)=>{let a=arqueiros.get(id);if(!a){a=criarAvatarArqueiroWilddraw(avatares?.[id],cores[id%8]);a.grupo.visible=false;cena.add(a.grupo);arqueiros.set(id,a);tela.dataset.biotipos=[...arqueiros].sort((a,b)=>a[0]-b[0]).map(([vaga,m])=>vaga+":"+m.biotipo).join(",");}return a;};
const proj=new T.Vector3();
let zoomEnsaio=zoomPrevia,deslocamentoEnsaio={x:0,y:0},zoomCamera=lerCameraWilddraw().zoom as number;
let limitesVista:LimitesVista={x1:-W*.5-.8,x2:W*.5+.8,y1:-H*.38-2.05,y2:H*.38+2.05};
function prepararVista(){
    if(!terrenoAtivo)return;
    let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity;
    for(const contorno of terrenoAtivo.contornos)for(const {x,y} of contorno){
      proj.set(x,-y,TRANSFORMACAO_WILDDRAW.piso+elevar(x,y)).applyMatrix4(cam.matrixWorldInverse);
      x1=Math.min(x1,proj.x);x2=Math.max(x2,proj.x);y1=Math.min(y1,proj.y);y2=Math.max(y2,proj.y);
    }
    if(Number.isFinite(x1))limitesVista={x1:x1-1.55,x2:x2+1.55,y1:y1-1.87,y2:y2+3.13};
  }
function enquadrar(w:number,h:number,j?:EstadoLimiar["jogadores"][number]){
    let alvo: {x:number;y:number}|undefined;
    if(j){proj.set(j.x+(zoomPrevia>1?deslocamentoEnsaio.x:0),-j.y-(zoomPrevia>1?deslocamentoEnsaio.y:0),elevar(j.x,j.y)+elevarTorre(j.x,j.y)+.8).applyMatrix4(cam.matrixWorldInverse);alvo={x:proj.x,y:proj.y};}
    const v=vistaWilddraw(limitesVista,w/h,alvo,fitMapa||zoomPrevia>1?1:zoomCamera);
    if(fitMapa){const hx=(limitesVista.x2-limitesVista.x1)/2,hy=(limitesVista.y2-limitesVista.y1)/2,
      centroX=(limitesVista.x1+limitesVista.x2)/2,centroY=(limitesVista.y1+limitesVista.y2)/2,
      mx=Math.max(hx,hy*w/h),my=mx*h/w;
      v.left=centroX-mx;v.right=centroX+mx;v.bottom=centroY-my;v.top=centroY+my;}

    if(zoomPrevia>1&&alvo){const hw=(v.right-v.left)/2/zoomEnsaio,hh=(v.top-v.bottom)/2/zoomEnsaio;
      v.left=alvo.x-hw;v.right=alvo.x+hw;v.bottom=alvo.y-hh;v.top=alvo.y+hh;}

    if(cam.left===v.left&&cam.right===v.right&&cam.bottom===v.bottom&&cam.top===v.top)return;
    Object.assign(cam,v);cam.updateProjectionMatrix();
  }
const sol=new T.DirectionalLight("#fff2d5",2.35),rim=new T.DirectionalLight("#8cdbdf",1.5);
sol.position.set(-10,9,12); rim.position.set(6,-8,5);
const ambiente=new T.HemisphereLight("#d0e8fb","#53474d",1.45); cena.add(sol,rim,ambiente);
configurarRenderCartoonWilddraw(gl,"arena");
const esfera=new T.SphereGeometry(1,12,9), dodeca=new T.DodecahedronGeometry(1), cubo=new T.BoxGeometry(), anel=new T.TorusGeometry(1,.056,7,36), disco=new T.CircleGeometry(1,30), oct=new T.OctahedronGeometry(1);
const forma=new T.Shape();
forma.moveTo(-.45,-.37); forma.lineTo(-.35,-.45); forma.lineTo(.35,-.45); forma.lineTo(.45,-.37); forma.lineTo(.45,.37); forma.lineTo(.35,.45); forma.lineTo(-.35,.45); forma.lineTo(-.45,.37); forma.closePath();
const pedra=new T.ExtrudeGeometry(forma,{depth:.125,bevelEnabled:true,bevelSegments:1,bevelThickness:.056,bevelSize:.037,steps:1});
const geometrias:T.BufferGeometry[]=[esfera,dodeca,cubo,anel,disco,oct,pedra],materiais:T.Material[]=[],lotes:T.InstancedMesh[]=[];
function metal(cor:string,emissive=0,metalness=.12){
    const m=new T.MeshStandardMaterial({color:cor,roughness:metalness>.45?.44:.72,metalness,emissive:cor,emissiveIntensity:emissive});materiais.push(m);return m;
  }
function plano(cor:string,op:number){
    const m=new T.MeshBasicMaterial({color:cor,transparent:true,opacity:op,depthWrite:false,toneMapped:false});materiais.push(m);return m;
  }
function mesh(g:T.BufferGeometry,m:T.Material,pai:T.Object3D,x:number,y:number,z:number,a:number,b:number,c:number){
    const o=new T.Mesh(g,m);pai.add(o);o.position.set(x,-y,z);o.scale.set(a,b,c);return o;
  }
function lote(g:T.BufferGeometry,m:T.Material,n:number){
    const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;lotes.push(o);cena.add(o);return o;
  }
const d=new T.Object3D(), cor=new T.Color();
let terrenoAtivo:MapaPartidaWilddraw|undefined;
const elevar=(x:number,y:number)=>(terrenoAtivo?.solo(x,y)??0)*TRANSFORMACAO_WILDDRAW.altura;
let torreAtiva=false,fracaoTorre=0;
let elevarEfeito:(x:number,y:number)=>number=()=>0;
const elevarTorre=(x:number,y:number)=>fracaoTorre>0&&terrenoAtivo?fracaoTorre*(elevacaoSentinelaWilddraw(TRANSFORMACAO_WILDDRAW.altura)+elevar(terrenoAtivo.centro.x,terrenoAtivo.centro.y)-elevar(x,y)):0;
function inst(o:T.InstancedMesh,x:number,y:number,z:number,a:number,b:number,c:number,tom?:string,rot=0,rx=0,ry=0,pitch=0){
    if(o.count>=o.instanceMatrix.count)return;
    d.position.set(x,-y,z+elevar(x,y)+elevarEfeito(x,y));d.rotation.set(rx,ry-pitch,rot,pitch?"ZYX":"XYZ");d.scale.set(a,b,c);d.updateMatrix();
    const i=o.count++;o.setMatrixAt(i,d.matrix);if(tom)o.setColorAt(i,cor.set(tom));
  }
function sync(o:T.InstancedMesh){sincronizarLoteWilddraw(o);}
const escuro=metal(p.escuro,.08),bloco=metal(p.fundo,.08,.23),dourado=metal(p.ouro,.4,.48),vagaLuz=metal(p.luz,.76,.31);
const neutro=metal("#ffffff"),neutroEmite=metal("#ffffff",.32),solo=metal(p.preto);
mesh(cubo,solo,cena,W/2,H/2,-1.12,W,H,.47);
const azulejo=lote(pedra,neutro,W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=x+y*W;
    const trilha=Math.abs(x-W/2+.5)<2.4||Math.abs(y-H/2+.5)<1.6;
    const borda=Math.min(x,y,W-x-1,H-y-1)<2;
    const corPiso=bioma==="jardim"?(trilha?"#8d8470":borda?"#556646":p.piso):p.piso;
    const c=cor.set(corPiso).multiplyScalar(.78+(i*91%19)*.023).getHexString();
    inst(azulejo,x+.5,y+.5,-.84,.965,.965,1,"#"+c,(i%5===0?.016:0));
  }
sync(azulejo);
for(const y of [.16,H-.16])mesh(cubo,dourado,cena,W/2,y,-.40,W,.096,.20);
for(const x of [.16,W-.16])mesh(cubo,dourado,cena,x,H/2,-.40,.096,H,.20);
mesh(anel,bloco,cena,W/2,H/2,-.54,3.95,3.95,.16);
mesh(anel,bloco,cena,W/2,H/2,-.54,3.32,3.32,.16);
for(let i=0;i<12;i++){
    const a=i*Math.PI/6,r=3.95;
    mesh(oct,vagaLuz,cena,W/2+Math.cos(a)*r,H/2+Math.sin(a)*r,-.43,.105,.105,.065);
  }
for(const [x,y] of [[.64,.67],[W-.64,.67],[.64,H-.67],[W-.64,H-.67]]){
    mesh(pedra,escuro,cena,x,y,-.35,.89,.9,1.45);
    mesh(anel,dourado,cena,x,y,.26,.39,.39,.48);
    mesh(oct,vagaLuz,cena,x,y,.32,.24,.28,.3);
  }
const debris=lote(dodeca,neutro,114);
for(let i=0;i<114;i++){
    const pz=i%2?i*77%270/10+.5:i*49%170/10+.41;
    const x=i%2?pz:i%4===0?.36:W-.36,y=i%2?(i%4===1?.43:H-.43):pz;
    inst(debris,x,y,-.25,.08+(i*13%10)*.017,.07+(i*11%8)*.016,.12,i%3?p.escuro:p.luz,i*.17);
  }
sync(debris);
if(bioma==="jardim"){
    // Vergas e pilares estão fora da superfície jogável; nada esconde as criaturas.
    const granito=lote(pedra,neutro,85),musgo=lote(dodeca,neutro,98),erva=lote(oct,neutro,62);
    const tons=["#52665b","#647568","#758479","#455851"];
    for(let i=0;i<28;i++){
      const x=.55+i*.98, de=i%9===4||i%9===5?1:2;
      for(let j=0;j<de;j++)inst(granito,x,-.15,-.28+j*.29,.94,.61,1.9,tons[(i+j)%4],(i%3-1)*.06);
      if(i%3!==0)inst(musgo,x,-.16,-.08+de*.29,.42,.23,.085,i%2?"#617848":"#77974c",i*.2);
    }
    for(const centro of [4.2,14,23.8]){
      for(const lado of [-1,1])for(let n=0;n<4;n++)inst(granito,centro+lado*.83,-.55,-.23+n*.32,.49,.53,2.2,tons[n],.03*lado);
      for(let i=0;i<7;i++){
        const a=i*Math.PI/6;
        inst(granito,centro+Math.cos(a)*.82,-.55,.80+Math.sin(a)*.62,.44,.52,1.75,tons[i%4],Math.cos(a)*.40);
      }
    }
    for(let i=0;i<57;i++){
      const x=.5+(i*97%265)/10,y=i%2?H-.46+i%3*.16:.23+i%3*.14;
      const cor=i%7===0?"#d8b56a":i%3===0?"#84a76a":"#486c46";
      inst(erva,x,y,-.28+(i%5)*.043,.13+i%4*.066,.24+i%7*.06,.48,cor,i*1.91);
      if(i%2)inst(musgo,x,y,-.40,.31,.23,.14,"#56754c",i*.43);
    }
    for(const [x,y] of [[1.4,1.2],[26.4,1.2],[1.3,16.8],[26.5,17.0]]){
      inst(granito,x,y,-.36,.8,.62,1.5,"#858773",.1);
      inst(granito,x,y-.18,-.15,.6,.6,2.1,"#5f7764",.2);
      inst(musgo,x+.14,y-.03,-.02,.36,.31,.18,"#8a984d");
    }
    [granito,musgo,erva].forEach(sync);
  }
const cenarioAnterior=cena.children.filter(o=>o instanceof T.Mesh);
const palcoTerreno=new T.Group();
const transform=TRANSFORMACAO_WILDDRAW;
palcoTerreno.position.set(transform.x,-transform.y,transform.piso);
palcoTerreno.rotation.x=Math.PI/2;
palcoTerreno.scale.set(transform.escala,transform.altura,transform.escala);
cena.add(palcoTerreno);
const fontes=new Map<string,{fonte:T.Object3D;kit:KitBiomaWilddraw}>();
const carregando=new Set<string>();
let festivalMontado:T.Group|undefined,chaveFestival=""; let acontecimentoMontado:T.Group|undefined,chaveAcontecimento=""; let segredoMontado:T.Group|undefined,chaveSegredo=""; let perigosMontados:T.Group|undefined,chavePerigos=""; let objetosMontados:T.Group|undefined,chaveObjetos=""; let terrenoMontado:T.Object3D|undefined,chaveDoTerreno=""; let torreMontada:T.Group|undefined,ruinaMontada:T.Group|undefined;
function liberar(obj:T.Object3D){
    obj.traverse(o=>{
      if(!(o instanceof T.Mesh)&&!(o instanceof T.Points))return;
      if(o instanceof T.InstancedMesh)o.dispose();
      o.geometry.dispose();
      const mats=Array.isArray(o.material)?o.material:[o.material];
      for(const m of mats)m.dispose();
    });
  }
let mapasJardim:MaterialJardimMapas|null=null,sementeMapas:number|undefined;
function limparMapasJardim(){mapasJardim?.destruir();mapasJardim=null;sementeMapas=undefined;}
function trocarTerreno(sentinela:boolean,jogadores=8,nivel=1){
    const mapa=terrenoAtivo,kit=mapa?fontes.get(mapa.bioma)?.kit:undefined;
    const chave=mapa?mapa.bioma+":"+mapa.semente+":"+Boolean(kit)+":"+sentinela+":"+(sentinela?jogadores:0)+":"+Boolean(mapa.campo)+":"+mapa.versao:"";
    if(mapasJardim)adaptarMaterialJardimWilddraw(mapasJardim,nivel);
    if(chaveDoTerreno===chave)return;
    chaveDoTerreno=chave;
    if(terrenoMontado){palcoTerreno.remove(terrenoMontado);liberar(terrenoMontado);terrenoMontado=undefined;torreMontada=undefined;ruinaMontada=undefined;festivalMontado=undefined;chaveFestival="";objetosMontados=undefined;chaveObjetos="";perigosMontados=undefined;chavePerigos="";segredoMontado=undefined;chaveSegredo="";acontecimentoMontado=undefined;chaveAcontecimento="";}
    cenarioAnterior.forEach(o=>{o.visible=!mapa;});
    if(mapa?.bioma!=="jardim"||!mapa.campo)limparMapasJardim();
    tela.dataset.materialJardim="base";
    if(!mapa)return;
    p=PALETA_LIMIAR[mapa.bioma as BiomaLimiar]??PALETA_LIMIAR[bioma];
    // Preview dos poderes mantém luz de treino; capítulo e mapa têm o horário da semente.
    const hora=zoomPrevia>1?HORARIOS_WILDDRAW[1]:horarioCapituloWilddraw(mapa.semente);
    cena.background=new T.Color(p.preto).lerp(new T.Color(hora.fundo),.24);
    sol.color.set(hora.sol);sol.intensity=hora.intensidade;sol.position.set(hora.pos[0],hora.pos[1],hora.pos[2]);
    rim.color.set(hora.rim);rim.intensity=hora.rimI;
    ambiente.color.set(hora.ceu);ambiente.groundColor.set(hora.chao);ambiente.intensity=hora.ambiente;
    tela.dataset.horario=hora.id;
    (lagos.material as T.MeshBasicMaterial).color.set(p.luz);
    if(mapa.bioma==="jardim"&&mapa.campo){
      if(sementeMapas!==mapa.semente){limparMapasJardim();sementeMapas=mapa.semente;mapasJardim=criarMapasJardimWilddraw(gl,mapa.semente,nivel);}
      if(mapasJardim){adaptarMaterialJardimWilddraw(mapasJardim,nivel);tela.dataset.materialJardim="material-maker";}
    }
    const pedra=mapasJardim;
    if(mapa.campo)terrenoMontado=montarCampoWilddraw(mapa.campo,mapa.bioma,kit,pedra?m=>aplicarMaterialJardimWilddraw(m,pedra):undefined);
    if(sentinela){
      const x=(mapa.centro.x-transform.x)/transform.escala,z=(mapa.centro.y-transform.y)/transform.escala;
      terrenoMontado??=montarChaoWilddraw(mapa.bioma,mapa.semente,p.piso,{x,z,raio:1.02});
      const y=mapa.solo(mapa.centro.x,mapa.centro.y)??0;
      const base=Array.from({length:12},(_,i)=>mapa.solo(mapa.centro.x+Math.cos(i*Math.PI/6)*.70,mapa.centro.y+Math.sin(i*Math.PI/6)*.70)??y);
      const profundidade=fundacaoTorreSentinelaWilddraw(y,base),torre=criarTorreSentinelaWilddraw(p.luz,jogadores,mapa.bioma as BiomaLimiar,profundidade);
      tela.dataset.estiloTorreSentinela=torre.userData.familia;
      torre.position.set(x,y,z);terrenoMontado.add(torre);torreMontada=torre;ruinaMontada=criarRuinaSentinelaWilddraw(mapa.bioma as BiomaLimiar,profundidade);ruinaMontada.position.set(x,y,z);ruinaMontada.visible=false;terrenoMontado.add(ruinaMontada);
    }else if(!terrenoMontado)terrenoMontado=kit?montarComPecasDoBlender(kit,mapa.semente):montarChaoWilddraw(mapa.bioma,mapa.semente,p.piso);
    palcoTerreno.add(terrenoMontado);
    tela.dataset.semente=String(mapa.semente);tela.dataset.bioma=mapa.bioma;
    tela.dataset.barranco=terrenoMontado.getObjectByName("barranco-esculpido-jardim")?"esculpido":"base";
    tela.dataset.maquete=String(Boolean(terrenoMontado.getObjectByName("marco-modelado-da-maquete")));
    if((!mapa.campo&&sentinela)||carregando.has(mapa.bioma)||kit)return;
    const asset=BIOMAS_WILDDRAW.find(b=>b.id===mapa.bioma)?.asset;
    if(!asset)return;
    carregando.add(mapa.bioma);
    void arteOfflineWilddraw.carregar(asset+".glb").then(dados=>new GLTFLoader().parseAsync(dados,"/games-player/wilddraw/")).then(({scene})=>{
      if(morto){liberar(scene);return;}
      fontes.set(mapa.bioma,{fonte:scene,kit:lerKitDoBlender(scene,mapa.bioma)});
      for(const [id,origem] of fontes)if(fontes.size>4&&id!==mapa.bioma&&id!==terrenoAtivo?.bioma){
        liberar(origem.fonte);fontes.delete(id);carregando.delete(id);
      }
      if(terrenoAtivo?.bioma===mapa.bioma)atualizarArte?.();
    }).catch(()=>{carregando.delete(mapa.bioma); /* O terreno geométrico continua jogável se o kit não carregar. */ });
  }
const lotesDinamicos=criarLotesCenaLimiarWilddraw(lote, dodeca, neutro, disco, plano, p, anel, vagaLuz, pedra, geometrias, cubo, metal, oct, neutroEmite, esfera);
const {lagos}=lotesDinamicos;
let perdido=false,morto=false,w0=0,h0=0,q0=0;
let mobsVisiveis:readonly number[]=[];
const filaVfxFlecha=criarFilaVfxFlechaWilddraw(),filaVfxMeteoro=criarFilaVfxMeteoroWilddraw(); let vfxFlecha=criarVfxFlechaEffekseerWilddraw(gl);
function esconder(){tela.style.visibility="hidden";mobsVisiveis=[];vfxFlecha.limpar();}
const perdeu=(e:Event)=>{e.preventDefault();perdido=true;esconder();vfxFlecha.destruir();filaVfxFlecha.limpar();filaVfxMeteoro.limpar();}; const voltou=()=>{perdido=false;limparMapasJardim();chaveDoTerreno="";vfxFlecha=criarVfxFlechaEffekseerWilddraw(gl);};
tela.addEventListener("webglcontextlost",perdeu); tela.addEventListener("webglcontextrestored",voltou);
const eixo=new T.Vector3(0,1,0),vet=new T.Vector3();
function segmentoLote(o:T.InstancedMesh,x:number,y:number,z:number,tx:number,ty:number,tz:number,grossura:number,tom?:string,preciso=false){
    if(o.count>=o.instanceMatrix.count)return;
    const za=z+elevar(x,y)+elevarEfeito(x,y),zb=tz+elevar(tx,ty)+elevarEfeito(tx,ty),dx=tx-x,dy=ty-y,dz=zb-za,len=Math.hypot(dx,dy,dz);
    if(len<.0001)return;
    d.position.set((x+tx)/2,-(y+ty)/2,(za+zb)/2);
    d.quaternion.setFromUnitVectors(eixo,vet.set(dx/len,-dy/len,dz/len));
    d.scale.set(grossura,len*(preciso?.5:1.025),grossura);d.updateMatrix();
    const i=o.count++;o.setMatrixAt(i,d.matrix);if(tom)o.setColorAt(i,cor.set(tom));
  }
const animacaoCombate=criarInterpoladorCombateWilddraw(),trajetosSentinela=cacheTrajetosSentinelaWilddraw();
const mobCamada=criarMobsPartidaWilddraw(cena);
const eliminados=new Map<number,{x:number;y:number;cor:string;t:number}>();
let presentes=new Map<number,{x:number;y:number;cor:string}>(),passoAnterior=-1,andarAnterior=-1;
function corMonstro(tipo:string){return tipo==="colosso"?"#8d4569":tipo==="vigia"?"#6c6090":tipo==="vesper"?"#43a49f":"#7b984f";}
return {
...lotesDinamicos,
get mobsVisiveis(){return mobsVisiveis},set mobsVisiveis(v:typeof mobsVisiveis){mobsVisiveis=v},
zoomPrevia,
get zoomEnsaio(){return zoomEnsaio},set zoomEnsaio(v:typeof zoomEnsaio){zoomEnsaio=v},
get deslocamentoEnsaio(){return deslocamentoEnsaio},set deslocamentoEnsaio(v:typeof deslocamentoEnsaio){deslocamentoEnsaio=v},
mobCamada,
animacaoCombate,
movimentos,
reacoes,
quedas,
get tempoMovimento(){return tempoMovimento},set tempoMovimento(v:typeof tempoMovimento){tempoMovimento=v},
get presentes(){return presentes},set presentes(v:typeof presentes){presentes=v},
eliminados,
esconder,
get perdido(){return perdido},set perdido(v:typeof perdido){perdido=v},
get morto(){return morto},set morto(v:typeof morto){morto=v},
get gl(){return gl},set gl(v:typeof gl){gl=v},
tela,
get terrenoAtivo(){return terrenoAtivo},set terrenoAtivo(v:typeof terrenoAtivo){terrenoAtivo=v},
get torreAtiva(){return torreAtiva},set torreAtiva(v:typeof torreAtiva){torreAtiva=v},
get fracaoTorre(){return fracaoTorre},set fracaoTorre(v:typeof fracaoTorre){fracaoTorre=v},
get elevarEfeito(){return elevarEfeito},set elevarEfeito(v:typeof elevarEfeito){elevarEfeito=v},
trocarTerreno,
get chaveFestival(){return chaveFestival},set chaveFestival(v:typeof chaveFestival){chaveFestival=v},
get festivalMontado(){return festivalMontado},set festivalMontado(v:typeof festivalMontado){festivalMontado=v},
get terrenoMontado(){return terrenoMontado},set terrenoMontado(v:typeof terrenoMontado){terrenoMontado=v},
liberar,
get torreMontada(){return torreMontada},set torreMontada(v:typeof torreMontada){torreMontada=v},
get ruinaMontada(){return ruinaMontada},set ruinaMontada(v:typeof ruinaMontada){ruinaMontada=v},
filaVfxFlecha,
filaVfxMeteoro,
get vfxFlecha(){return vfxFlecha},set vfxFlecha(v:typeof vfxFlecha){vfxFlecha=v},
trajetosSentinela,
get objetosMontados(){return objetosMontados},set objetosMontados(v:typeof objetosMontados){objetosMontados=v},
get chaveObjetos(){return chaveObjetos},set chaveObjetos(v:typeof chaveObjetos){chaveObjetos=v},
cam,
get perigosMontados(){return perigosMontados},set perigosMontados(v:typeof perigosMontados){perigosMontados=v},
get chavePerigos(){return chavePerigos},set chavePerigos(v:typeof chavePerigos){chavePerigos=v},
get segredoMontado(){return segredoMontado},set segredoMontado(v:typeof segredoMontado){segredoMontado=v},
get chaveSegredo(){return chaveSegredo},set chaveSegredo(v:typeof chaveSegredo){chaveSegredo=v},
get acontecimentoMontado(){return acontecimentoMontado},set acontecimentoMontado(v:typeof acontecimentoMontado){acontecimentoMontado=v},
get chaveAcontecimento(){return chaveAcontecimento},set chaveAcontecimento(v:typeof chaveAcontecimento){chaveAcontecimento=v},
prepararVista,
get w0(){return w0},set w0(v:typeof w0){w0=v},
get h0(){return h0},set h0(v:typeof h0){h0=v},
get q0(){return q0},set q0(v:typeof q0){q0=v},
fitMapa,
get zoomCamera(){return zoomCamera},set zoomCamera(v:typeof zoomCamera){zoomCamera=v},
enquadrar,
get passoAnterior(){return passoAnterior},set passoAnterior(v:typeof passoAnterior){passoAnterior=v},
get andarAnterior(){return andarAnterior},set andarAnterior(v:typeof andarAnterior){andarAnterior=v},
corMonstro,
inst,
get p(){return p},set p(v:typeof p){p=v},
elevar,
segmentoLote,
arqueiros,
arcosPorJogador,
armasPorJogador,
permanentes,
elevarTorre,
arqueiro,
avatares,
familiarPermanente,
armaDoJogador,
arcoDoJogador,
sync,
cena,
proj,
perdeu,
voltou,
lotes,
geometrias,
materiais,
limparMapasJardim,
fontes
};
}
export type ContextoCenaLimiarWilddraw=NonNullable<ReturnType<typeof criarRecursosCenaLimiarWilddraw>>;
