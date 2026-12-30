import {ecossistemaSubBiomaWilddraw} from "./ecossistemasSubBiomasWilddraw";
import {montarFloraEcossistemaWilddraw} from "./floraEcossistemasWilddraw";
import {montarClimaVisualSubBiomaWilddraw,animarClimaVisualSubBiomaWilddraw} from "./climaVisualSubBiomaWilddraw";
import { montarSubBiomaVisualWilddraw } from "./cenaSubBiomasVisuaisWilddraw";
import { formacoesDaCratera } from './ornamentosCrateraWilddraw';
import { montarFormacoesDaCratera } from './estruturasCrateraWilddraw';
import { vestigiosDasOssadas } from './ornamentosOssadasWilddraw';
import { montarVestigiosDasOssadas } from './estruturasOssadasWilddraw';
import { pomaresCelestes } from './ornamentosPomarWilddraw';
import { montarPomaresCelestes } from './estruturasPomarWilddraw';
import { galeriasDosEspelhos } from './ornamentosEspelhosWilddraw';
import { montarGaleriasEspelhos } from './estruturasEspelhosWilddraw';
import { estruturasDoRecife } from './ornamentosRecifeWilddraw';
import { montarEstruturasRecife } from './estruturasRecifeWilddraw';
import { fortificacoesDoTrovao } from './ornamentosTrovaoWilddraw';
import { montarFortificacoesTrovao } from './estruturasTrovaoWilddraw';
import { relictosDoBosque } from './ornamentosBosqueWilddraw';
import { montarRelictosBosque } from './estruturasBosqueWilddraw';
import { estruturasDaForja } from "./ornamentosForjaWilddraw";
import { montarForjaSubmersa } from "./estruturasForjaWilddraw";
import * as T from "three";
import { coloniasDeEsporos } from "./ornamentosEsporosWilddraw";
import { montarColoniasEsporos } from "./estruturasEsporosWilddraw";
import { acervoDaBiblioteca } from "./ornamentosBibliotecaWilddraw";
import { montarAcervo } from "./estruturasBibliotecaWilddraw";
import { estruturasDasFalesias } from "./ornamentosCobreWilddraw";
import { montarCobreDasFalesias } from "./estruturasCobreWilddraw";
import { vestigiosDoDeserto } from "./ornamentosCinzaWilddraw";
import { montarVestigiosCinza } from "./estruturasCinzaWilddraw";
import { esculpirPicosVidro } from "./ornamentosPicosWilddraw";
import { montarEspigoesVidro } from "./estruturasPicosWilddraw";
import { formarEscarpasSal } from "./ornamentosSalWilddraw";
import { montarEscarpasSal } from "./estruturasSalWilddraw";
import { marcosMina, trilhosMina } from "./ornamentosMinaWilddraw";
import { ornamentosCosta, travessiasCosta } from "./ornamentosCostaWilddraw";
import { montarEstruturasCosta } from "./estruturasCostaWilddraw";
import { oratoriosBrejo, passarelasBrejo, taboasBrejo } from "./ornamentosBrejoWilddraw";
import { marcasEclipse, santuariosEclipse } from "./ornamentosEclipseWilddraw";
import { calcadaDasPontesJardim, lajesGastasJardim } from "./ornamentosJardimWilddraw";
import { acabamentoCampoWilddraw } from "./acabamentosCampoWilddraw";
import { BASE_BARRANCO_JARDIM, limiteVisualJardim, baseSolidaJardim, construirSoloJardim, materialJardimTalhado } from "./barrancoJardimWilddraw";
import { BASE_PAISAGEM_WILDDRAW, baseFirmeWilddraw, marcosCampoWilddraw, type FormaCampo, type ObjetoCampo } from "./marcosCampoWilddraw";
import { montarArvoresCampo, pedraIrregularCampo, touceiraCampo, type ArvoreCampo, type EstiloArvoreCampo } from "./arvoresCampoWilddraw";
import { extrairMarcoDaMaqueteWilddraw, type KitBiomaWilddraw } from "./cenaBiomaWilddraw";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";

type Caixa={x:number;y:number;h:number;a:number;b:number;c:number;cor:string;g?:number};
const local=(x:number,y:number,h:number)=>new T.Vector3((x-X.x)/X.escala,h,(y-X.y)/X.escala);
const asColor=(s:string)=>new T.Color(s);

export function montarCampoWilddraw(campo:CampoPartidaWilddraw,bioma:string,kit?:KitBiomaWilddraw,aplicarPedra?:(m:T.MeshStandardMaterial)=>void){
  const g=new T.Group(),pal=campo.perfil;
  const cratera=bioma==="cratera-rubra",ossadas=bioma==="vale-ossadas",pomar=bioma==="pomar-celeste",espelhos=bioma==="salao-espelhos",recife=bioma==="recife-madreperola",trovao=bioma==="bastilha-trovao",bosque=bioma==="bosque-invertido",esporos=bioma==="campo-esporos",biblioteca=bioma==="biblioteca-viva",cobre=bioma==="falesias-cobre",cinza=bioma==="deserto-cinza",vidro=bioma==="picos-vidro",forja=bioma==="forja-submersa",sal=bioma==="desfiladeiro-sal",mina=bioma==="mina-ambar",costa=bioma==="costa-afundada",brejo=bioma==="brejo-sinos",eclipse=bioma==="eclipse",geada=bioma==="geada",jardim=bioma==="jardim",acabamento=acabamentoCampoWilddraw(bioma),continuo=jardim||!!acabamento;
  const eco=ecossistemaSubBiomaWilddraw(campo,bioma),subBioma=eco?.visual;
  if(subBioma){g.add(montarSubBiomaVisualWilddraw(campo,subBioma));g.userData.subBiomaVisual=subBioma;}
  if(eco){g.add(montarClimaVisualSubBiomaWilddraw(campo,eco),montarFloraEcossistemaWilddraw(campo,eco));g.userData.ecossistemaWilddraw=eco;}
  const seco=["mina-ambar","desfiladeiro-sal","deserto-cinza","falesias-cobre","vale-ossadas","cratera-rubra"].includes(bioma);
  const corais=bioma==="recife-madreperola"||bioma==="costa-afundada"||bioma==="forja-submersa";
  const arvores:ArvoreCampo[]=[];
  const estilo:EstiloArvoreCampo=seco?"seco":pal.aguaTipo==="gelo"||bioma==="bastilha-trovao"?"conifera":"folhosa";
  const cor=new T.Color(),cor2=asColor(pal.musgo),base=asColor(pal.terra),fundo=asColor(cinza?"#362e30":pal.agua);
  const v:number[]=[],c:number[]=[];
  const rochas:Caixa[]=[],folhagens:Caixa[]=[],tijolos:Caixa[]=[],luzes:Caixa[]=[];
  const acaso=campo.acaso;
  const lajesDoJardim=jardim?lajesGastasJardim(campo):[];
  const altura=campo.altura, marcos=marcosCampoWilddraw(campo);
  const marcoDaMaquete=!cratera&&!ossadas&&!pomar&&!espelhos&&!recife&&!trovao&&!bosque&&!esporos&&!biblioteca&&!cobre&&!cinza&&!vidro&&!forja&&!sal&&!mina&&!costa&&!brejo&&!eclipse&&kit&&extrairMarcoDaMaqueteWilddraw(kit,!!acabamento);
  const xMarcoProprio=marcos[0]?.x??8,yVista=-1.90;
  const localGeada=geada?[14,11,17,8,20].find(x=>campo.aberto||[-2,-1,0,1,2].every(dx=>
    [-.8,0,.8].every(dy=>Math.abs(campo.secao(x+dx,yVista+dy).banda)>campo.margem+.32))):undefined;
  const xVista=geada?localGeada??14:[xMarcoProprio,14,22,6,19,9].find(x=>[-2.4,0,2.4].every(dx=>
    baseFirmeWilddraw(campo,x+dx,yVista)!==undefined))??xMarcoProprio;
  const referencia=geada&&localGeada===undefined?undefined:marcoDaMaquete;
  const santuarios=eclipse?santuariosEclipse(campo):undefined;
  const oratorios=brejo?oratoriosBrejo(campo):undefined;
  const salar=sal?formarEscarpasSal(campo):undefined;
  if(salar)g.add(montarEscarpasSal(campo,salar.faces));
  const crateraViva=cratera?formacoesDaCratera(campo):undefined;
  if(crateraViva)g.add(montarFormacoesDaCratera(crateraViva.faces));
  const ossadasVivas=ossadas?vestigiosDasOssadas(campo):undefined;
  if(ossadasVivas)g.add(montarVestigiosDasOssadas(ossadasVivas.faces));
  const pomarVivo=pomar?pomaresCelestes(campo):undefined;
  if(pomarVivo)g.add(montarPomaresCelestes(pomarVivo.faces));
  const galerias=espelhos?galeriasDosEspelhos(campo):undefined;
  if(galerias)g.add(montarGaleriasEspelhos(galerias.faces));
  const baixios=recife?estruturasDoRecife(campo):undefined;
  if(baixios)g.add(montarEstruturasRecife(baixios.faces));
  const bastilha=trovao?fortificacoesDoTrovao(campo):undefined;
  if(bastilha)g.add(montarFortificacoesTrovao(bastilha.faces));
  const relictos=bosque?relictosDoBosque(campo):undefined;
  if(relictos)g.add(montarRelictosBosque(relictos.faces));
  const colonias=esporos?coloniasDeEsporos(campo):undefined;
  if(colonias)g.add(montarColoniasEsporos(colonias.faces));
  const bibliotecaViva=biblioteca?acervoDaBiblioteca(campo):undefined;
  if(bibliotecaViva)g.add(montarAcervo(campo,bibliotecaViva));
  const falesias=cobre?estruturasDasFalesias(campo):undefined;
  if(falesias)g.add(montarCobreDasFalesias(campo,falesias.barras));
  const vestigios=cinza?vestigiosDoDeserto(campo):undefined;
  if(vestigios)g.add(montarVestigiosCinza(vestigios.faces));
  const picos=vidro?esculpirPicosVidro(campo):undefined;
  if(picos)g.add(montarEspigoesVidro(picos.faces));
  const oficinas=forja?estruturasDaForja(campo):undefined;
  if(oficinas)g.add(montarForjaSubmersa(campo,oficinas));
  const minas=mina?marcosMina(campo):undefined;
  const nau=costa?ornamentosCosta(campo):undefined;
  const marcas=eclipse?marcasEclipse(campo):[];
  if(nau?.vigas.length)g.add(montarEstruturasCosta(nau.vigas));
  const enfeites=colonias||bibliotecaViva||falesias||vestigios||picos||oficinas?[]:salar?.pecas??minas?.pecas??nau?.pecas??oratorios?.pecas??santuarios?.pecas??acabamento?.enfeites(campo)??[];
  const limparEstufas=geada?enfeites.filter(m=>m.forma==="bloco"&&m.w>1.9&&m.d>=1.27):[];
  const chao=(x:number,y:number)=>!["agua","borda"].includes(campo.classe(x,y));
  const nivelAgua=-.74;
  function vertex(x:number,y:number,h:number,tom:T.Color){
    v.push((x-X.x)/X.escala,h,(y-X.y)/X.escala);c.push(tom.r,tom.g,tom.b);
  }
  function quad(x:number,y:number,d:number,n:number){
    const cx=x+d/2,cy=y+d/2;
    if(!chao(cx,cy))return;
    const h00=altura(x,y),h01=altura(x,y+d),h11=altura(x+d,y+d),h10=altura(x+d,y);
    const mistura=.44+.20*Math.sin(x*.43+y*.56)*Math.cos(y*.37-x*.41)+.08*acaso(n);
    cor.copy(base).lerp(cor2,Math.max(0,Math.min(1,mistura))).multiplyScalar(.94+acaso(n+800)*.11);
    vertex(x,y,h00,cor);vertex(x,y+d,h01,cor);vertex(x+d,y+d,h11,cor);
    vertex(x,y,h00,cor);vertex(x+d,y+d,h11,cor);vertex(x+d,y,h10,cor);
    const viz=[{q:[x,y,h00,x,y+d,h01],x:cx-d,y:cy},{q:[x,y+d,h01,x+d,y+d,h11],x:cx,y:cy+d},
      {q:[x+d,y+d,h11,x+d,y,h10],x:cx+d,y:cy},{q:[x+d,y,h10,x,y,h00],x:cx,y:cy-d}];
    for(const borda of viz)if(!chao(borda.x,borda.y)){
      const [ax,ay,az,bx,by,bz]=borda.q;
      cor.set(pal.pedra).multiplyScalar(.57+.14*acaso(n+31));
      const alturaRochosa=nivelAgua-.04;
      vertex(ax,ay,az,cor);vertex(bx,by,bz,cor);cor.multiplyScalar(.72);vertex(bx,by,alturaRochosa,cor);
      vertex(ax,ay,az,cor);vertex(bx,by,alturaRochosa,cor);vertex(ax,ay,alturaRochosa,cor);
    }
  }
  if(continuo){
    const talude=construirSoloJardim(campo,acabamento?.talude);
    const modelo=new T.Mesh(talude.geometria,materialJardimTalhado(acabamento?.talude,bioma,campo.semente));
    modelo.name="barranco-esculpido-jardim";g.add(modelo);
    for(const r of talude.rochas){
      const tamanho=r.peso,cota=Math.min(r.base,baseSolidaJardim(campo,r.x,r.y)+.025);
      rochas.push({x:r.x,y:r.y,h:cota+tamanho*.19,a:tamanho*1.23,b:tamanho*.90,c:tamanho*.50,
        cor:asColor(ossadas?["#87755e","#a18a6d","#736357"][Math.abs(Math.floor(r.x*37+r.y*49))%3]:recife?"#a1b4b0":bosque?"#667c59":esporos?"#67516b":cinza?"#807165":cobre?["#87624c","#a77a57","#695342","#68816d"][Math.abs(Math.floor(r.x*37+r.y*49))%4]:pal.pedra).multiplyScalar(.59+campo.acaso(Math.floor(r.x*404+r.y*851))*.24).getStyle(),g:r.angulo});
    }
  }else{
    let q=0;
    for(let y=-.5;y<18.5;y+=.24)for(let x=-.5;x<28.5;x+=.24)quad(x,y,.24,q++);
    const geom=new T.BufferGeometry();
    geom.setAttribute("position",new T.Float32BufferAttribute(v,3));geom.setAttribute("color",new T.Float32BufferAttribute(c,3));
    geom.computeVertexNormals();
    g.add(new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95})));
  }
  // A água corre por baixo da alvenaria, sem planos acima da superfície jogável.
  const pisoExteriorGeo=new T.PlaneGeometry(28,21);pisoExteriorGeo.rotateX(-Math.PI/2);
  const pisoExterior=new T.Mesh(pisoExteriorGeo,new T.MeshStandardMaterial({color:pal.mort,roughness:1}));
  pisoExterior.position.y=continuo?BASE_BARRANCO_JARDIM-.024:BASE_PAISAGEM_WILDDRAW;g.add(pisoExterior);
  const verticesRio:number[]=[];
  if(!campo.aberto){
    function ponto(t:number,lado:number){
      const k=campo.horizontal?-campo.secao(t,0).banda:-campo.secao(0,t).banda;
      const p=k+lado*(campo.margem+.23);
      return campo.horizontal?local(t,p,0):local(p,t,0);
    }
    const max=continuo?(campo.horizontal?42:35):campo.horizontal?37:25;
    for(let t=continuo?-17:-9;t<max;t+=.36){
      const a=ponto(t,-1),b=ponto(t,1),c=ponto(t+.36,-1),d=ponto(t+.36,1);
      const triangulos=campo.horizontal?[a,b,c,b,d,c]:[a,c,b,b,c,d];
      for(const q of triangulos)verticesRio.push(q.x,q.y,q.z);
    }
  }
  const geoAgua=new T.BufferGeometry();
  geoAgua.setAttribute("position",new T.Float32BufferAttribute(verticesRio,3));
  const agua=new T.Mesh(geoAgua,new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{fundo:{value:fundo},brilho:{value:asColor(cinza?"#8c6c56":pal.brilho)},tempo:{value:0},tipo:{value:pal.aguaTipo==="magma"?1:pal.aguaTipo==="gelo"?2:mina?4:sal?5:pal.aguaTipo==="poeira"?3:0}},
    vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 fundo; uniform vec3 brilho;uniform float tempo; uniform float tipo; varying vec2 p;
      void main(){float a=sin(p.x*8.+sin(p.y*4.+tempo*.6)*1.8+p.y*2.-tempo);
      float b=sin(p.y*18.+sin(p.x*5.)*2.+tempo*.8);
      float fio=pow(max(0.,a*b),11.); float rem=sin(p.x*4.-p.y*3.+tempo)*.06;
      float nivel=.17+rem+fio*.28;
      if(tipo==1.) nivel=.34+max(a*b,0.)*.43;
      if(tipo==2.) nivel=.25+fio*.20;
      if(tipo==3.){
        float poeira=sin(p.x*5.9+p.y*9.7+sin(p.x*8.8-tempo*.23)*.9);
        float luz=sin(p.y*2.8-p.x*3.7+tempo*.32);
        nivel=.16+.12*max(0.,poeira*luz)+.07*sin(p.x*12.1-p.y*17.4);
      }
      if(tipo==4.){
        float meandro=sin(p.x*3.1+p.y*4.6+sin(p.y*4.6-tempo*.09)*2.4);
        float cinza=sin(p.x*13.+sin(p.y*9.+p.x*6.)*2.)*sin(p.y*13.-p.x*5.);
        nivel=.055+.17*max(0.,meandro)+.085*pow(max(0.,cinza),4.);
      }
      if(tipo==5.){
        float vento=sin(p.x*7.6+sin(p.y*4.-tempo*.16)*1.7+p.y*5.2);
        float salina=sin(p.y*11.1-p.x*7.3+sin(p.x*4.7)*1.9);
        nivel=.16+.28*pow(max(0.,vento*salina),2.)+.045*sin(p.x*18.+p.y*29.);
      }
      gl_FragColor=vec4(mix(fundo,brilho,nivel),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  agua.position.y=nivelAgua;agua.name="rio-do-campo";g.add(agua);
  function pedra(x:number,y:number,h:number,a:number,b:number,c:number,n:number,giro=0){
    const k=acaso(n);tijolos.push({x,y,h,a,b,c,cor:cinza?asColor("#9a8574").multiplyScalar(.65+k*.37).getStyle():k<.16?pal.musgo:asColor(pal.pedra).multiplyScalar(.76+k*.36).getStyle(),g:giro});
  }
  // Lajes de escalas e cortes variados, seguindo os caminhos navegáveis e pontes.
  let passo=0;
  for(let y=.94;y<17.2;y+=.68)for(let x=.85;x<27.4;x+=.83){
    const k=820+passo++,cx=x+(acaso(k)-.5)*.19+(passo%2)*.043,cy=y+(acaso(k+15)-.5)*.16;
    const classe=campo.classe(cx,cy), piso=campo.solo(cx,cy,.19);
    if(piso===undefined)continue;
    if(biblioteca&&classe!=="ponte"){
      if(classe==="trilha"&&acaso(k+8)>.68&&campo.solo(cx,cy,.43)!==undefined){
        const fundo=Math.min(piso,altura(cx-.31,cy-.20),altura(cx+.31,cy+.20));
        tijolos.push({x:cx,y:cy,h:fundo-.021,a:.71+acaso(k+7)*.13,b:.32,c:.061,
          cor:["#8e7758","#9b835e","#817354","#a38c69"][k%4],g:((k%2)*Math.PI/2)+.15*(acaso(k+5)-.5)});
      }
      continue;
    }
    if(cobre||forja||(sal||vidro||cinza||esporos||bosque||recife||pomar||ossadas||cratera)&&classe!=="ponte")continue;
    if((trovao||espelhos)&&classe!=="ponte"&&(classe!=="trilha"||acaso(k+19)>.29))continue;
    if(mina&&classe!=="ponte"){
      if(acaso(k+44)<.12)tijolos.push({x:cx,y:cy,h:piso-.019,a:.23,b:.16,c:.076,cor:k%2?"#8d7252":"#665342",g:k*.66});
      continue;
    }
    if(costa){
      if(classe!=="ponte"&&acaso(k+9)<(classe==="trilha"?.32:.045)){
        const a=.13+acaso(k+13)*.27;
        tijolos.push({x:cx,y:cy,h:piso-.018,a,b:a*.68,c:.075,
          cor:["#9b987d","#b3ab8e","#7b806b"][k%3],g:acaso(k+12)*Math.PI});
      }
      if(classe==="ponte"||acaso(k+50)>.085)continue;
    }
    if(brejo&&classe==="ponte")continue;
    if(eclipse&&classe!=="ponte"&&marcas.some(m=>Math.hypot(m.x-cx,m.y-cy)<.61))continue;
    if(!costa&&!jardim&&(classe==="ponte"||(classe==="trilha"&&acaso(k+9)>(eclipse?.30:.19)||acaso(k+80)<.025)))
      {
        const painel=classe==="ponte"&&pal.marco==="sinos";
        const alturaBloco=.098+acaso(k+5)*.039;
        const b=alturaBloco/2-.023;
        const apoio=Math.min(piso,altura(cx-.25,cy-.18),altura(cx+.25,cy+.18));
        const estiloPiso=acabamento?.piso;
        const largura=eclipse?.53+acaso(k+1)*.38:geada?.39+acaso(k+1)*.57:estiloPiso==="tabuas"?.74:estiloPiso==="mosaico"?.54:estiloPiso==="cascalho"?.58:.65+acaso(k+1)*.31;
        const comprimento=eclipse?.41+acaso(k+1)*.18:geada?.34+acaso(k+2)*.30:estiloPiso==="tabuas"?.32:estiloPiso==="mosaico"?.52:estiloPiso==="cascalho"?.40:.48+acaso(k+2)*.23;
        const angulo=eclipse?.20*(acaso(k+6)-.5):geada?.31*(acaso(k+6)-.5):estiloPiso==="mosaico"?((k%2)*.055):.09*(acaso(k+6)-.5);
        pedra(cx,cy,apoio+b,largura,comprimento,alturaBloco,painel?k+5:k,angulo);
        const ultima=tijolos[tijolos.length-1];
        if(trovao)ultima.cor=(classe==="ponte"?["#54677a","#687d90","#455b6a","#8795a4"]:["#4b5967","#586676","#485868","#627180"])[k%4];
        else if(bosque&&classe==="ponte")ultima.cor=["#5e5141","#78634b","#8b7356","#6f6651"][k%4];
        else if(painel||estiloPiso==="tabuas")ultima.cor=acaso(k+10)>.4?"#77614b":"#8d7359";
        else if(estiloPiso==="trilho")ultima.cor=acaso(k+2)>.56?"#7f614c":"#9d8366";
        else if(biblioteca)ultima.cor=["#9e8c63","#6f6852","#aa9672","#817654"][k%4];
        else if(estiloPiso==="mosaico"&&k%4===0)ultima.cor=pal.brilho;
        else if(eclipse)ultima.cor=["#62546c","#51465e","#716278","#786981"][Math.floor(acaso(k+1)*4)];
        else if(geada)ultima.cor=["#758b96","#94a8ae","#889ca6","#b2c6c9"][Math.floor(acaso(k+1)*4)];
        else if(estiloPiso==="placas"&&k%5===0)ultima.cor=pal.terra;
      }
    else if((!jardim||classe!=="ponte")&&acaso(k+50)<.18)folhagens.push({x:cx,y:cy,h:piso-.017,a:.43,b:.36,c:.135,cor:pal.folhas[k%3]});
  }
  for(const m of marcas){
    const tangX=Math.cos(m.angulo)*m.largura*.59,tangY=-Math.sin(m.angulo)*m.largura*.59;
    const apoio=Math.min(altura(m.x,m.y),altura(m.x+tangX,m.y+tangY),altura(m.x-tangX,m.y-tangY));
    tijolos.push({x:m.x,y:m.y,h:apoio+.002,a:m.largura,b:m.cobre?.073:.18,c:.042,cor:m.cobre?"#b08c6b":"#887993",g:m.angulo});
  }
  // Vegetação no chão: cada raiz entra na fundação do terreno; não há copas avulsas.
  for(let i=0;i<174;i++){
    const n=3200+i*9,a=acaso(n),lado=i%4,sobre=lado<2;
    let x=sobre?28*a:lado===2?-.19-acaso(n+2)*1.6:28.19+acaso(n+2)*1.6;
    let y=sobre?(lado===0?-.18-acaso(n+2)*2.10:18.15+acaso(n+2)*1.75):18*a;
    if(continuo){
      const ondula=.81*Math.sin((sobre?x:y)*.49)+acaso(n+7)*2.50+(i%3===0?1.1:0);
      if(sobre)y+=(lado===0?-1:1)*ondula;
      else x+=(lado===2?-1:1)*ondula;
    }
    if(subBioma?.locais.some(m=>Math.abs(x-m.x)<m.rx+.34&&Math.abs(y-m.y)<m.ry+.35))continue;
    if(crateraViva?.bases.some(m=>Math.abs(x-m.x)<m.rx+.54&&Math.abs(y-m.y)<m.ry+.63))continue;
    if(ossadasVivas?.bases.some(m=>Math.abs(x-m.x)<m.rx+.54&&Math.abs(y-m.y)<m.ry+.63))continue;
    if(pomarVivo?.bases.some(m=>Math.abs(x-m.x)<m.rx+.54&&Math.abs(y-m.y)<m.ry+.63))continue;
    if(galerias?.bases.some(m=>Math.abs(x-m.x)<m.rx+.53&&Math.abs(y-m.y)<m.ry+.56))continue;
    if(baixios?.bases.some(m=>Math.abs(x-m.x)<m.rx+.60&&Math.abs(y-m.y)<m.ry+.55))continue;
    if(bastilha?.bases.some(m=>Math.abs(x-m.x)<m.rx+.60&&Math.abs(y-m.y)<m.ry+.60))continue;
    if(relictos?.bases.some(m=>Math.abs(x-m.x)<m.rx+.48&&Math.abs(y-m.y)<m.ry+.46))continue;
    if(colonias?.bases.some(m=>Math.abs(x-m.x)<m.rx+.54&&Math.abs(y-m.y)<m.ry+.55))continue;
    if(bibliotecaViva?.bases.some(m=>Math.abs(x-m.x)<m.rx+.58&&Math.abs(y-m.y)<m.ry+.51))continue;
    if(falesias?.bases.some(m=>Math.abs(x-m.x)<m.rx+.39&&Math.abs(y-m.y)<m.ry+.41))continue;
    if(vestigios?.bases.some(m=>Math.abs(x-m.x)<m.rx+.43&&Math.abs(y-m.y)<m.ry+.43))continue;
    if(picos?.bases.some(m=>Math.abs(x-m.x)<m.rx+.37&&Math.abs(y-m.y)<m.ry+.39))continue;
    if(oficinas?.some(m=>Math.abs(x-m.x)<m.rx+.28&&Math.abs(y-m.y)<m.ry+.36))continue;
    if(salar?.bases.some(m=>Math.abs(x-m.x)<m.rx+.32&&Math.abs(y-m.y)<m.ry+.42))continue;
    if(minas?.bases.some(m=>Math.abs(x-m.x)<m.rx+.39&&Math.abs(y-m.y)<m.ry+.38))continue;
    if(nau?.bases.some(m=>Math.abs(x-m.x)<m.rx+.52&&Math.abs(y-m.y)<m.ry+.52))continue;
    if(oratorios?.bases.some(m=>Math.abs(x-m.x)<m.rx+.46&&Math.abs(y-m.y)<m.ry+.54))continue;
    if(santuarios?.bases.some(m=>Math.abs(x-m.x)<m.rx+.47&&Math.abs(y-m.y)<m.ry+.51))continue;
    if(geada&&(limparEstufas.some(m=>Math.abs(x-m.x)<m.w*.5+.43&&Math.abs(y-m.y)<m.d*.5+.44)||
      referencia&&Math.abs(x-xVista)<2.65&&Math.abs(y-yVista)<1.28))continue;
    const chão=continuo?(limiteVisualJardim(campo,x,y)<-.04?undefined:baseSolidaJardim(campo,x,y)):baseFirmeWilddraw(campo,x,y);
    if(chão===undefined)continue;
    const fundacao=continuo?Math.min(baseSolidaJardim(campo,x,y),baseSolidaJardim(campo,x-.13,y-.12),baseSolidaJardim(campo,x+.13,y+.12))-.013:chão;
    const secoSemArvore=bioma==="cratera-rubra"||bioma==="desfiladeiro-sal";
    if(ossadas&&a<.41)continue;
    const tamanho=.21+acaso(n+3)*(recife?.42:bosque?.40:esporos?.47:vidro?.62:ossadas?.65:.85), rochaAlt=tamanho*(seco?.66:.47);
    rochas.push({x,y,h:fundacao+rochaAlt*(continuo?.52:.62),a:tamanho*1.27,b:tamanho*1.06,c:rochaAlt,cor:asColor(ossadas?["#87755e","#a18a6d","#736357"][i%3]:recife?"#a1b4b0":bosque?"#667c59":esporos?"#67516b":cinza?"#807165":cobre?["#87624c","#a77a57","#695342","#68816d"][i%4]:pal.pedra).multiplyScalar(.59+acaso(n+1)*.29).getStyle(),g:i});
    if(crateraViva?.bases.some(m=>Math.abs(x-m.x)<m.rx+.54&&Math.abs(y-m.y)<m.ry+.63))continue;
    if(ossadasVivas?.bases.some(m=>Math.abs(x-m.x)<m.rx+.54&&Math.abs(y-m.y)<m.ry+.63))continue;
    if(pomarVivo?.bases.some(m=>Math.abs(x-m.x)<m.rx+.54&&Math.abs(y-m.y)<m.ry+.63))continue;
    if(galerias?.bases.some(m=>Math.abs(x-m.x)<m.rx+.53&&Math.abs(y-m.y)<m.ry+.56))continue;
    if(baixios?.bases.some(m=>Math.abs(x-m.x)<m.rx+.60&&Math.abs(y-m.y)<m.ry+.55))continue;
    if(bastilha?.bases.some(m=>Math.abs(x-m.x)<m.rx+.60&&Math.abs(y-m.y)<m.ry+.60))continue;
    if(relictos?.bases.some(m=>Math.abs(x-m.x)<m.rx+.48&&Math.abs(y-m.y)<m.ry+.46))continue;
    if(colonias?.bases.some(m=>Math.abs(x-m.x)<m.rx+.54&&Math.abs(y-m.y)<m.ry+.55))continue;
    if(bibliotecaViva?.bases.some(m=>Math.abs(x-m.x)<m.rx+1.46&&Math.abs(y-m.y)<m.ry+2.68))continue;
    if(corais||secoSemArvore||acabamento?.borda==="rochosa"||acabamento?.borda==="ruina"||i%(seco?10:continuo?7:4)!==0)continue;
    if(!referencia&&marcos.some(m=>Math.hypot(m.x-x,m.y-y)<1.12)||referencia&&Math.hypot(xVista-x,yVista-y)<2.25)continue;
    if(oratorios?.bases.some(m=>Math.abs(x-m.x)<m.rx+1.46&&Math.abs(y-m.y)<m.ry+1.48))continue;
    if(eco&&acaso(n+144)>(eco.densidade*.7+.3))continue;
    const arv=(.71+acaso(n+4)*1.42)*(seco?.82:1)*(eco?.altura??1);
    const localArvore=local(x,y,fundacao-.018);
    arvores.push({x:localArvore.x,y:localArvore.y,z:localArvore.z,altura:arv,giro:i*2.68,tom:eco?"#"+new T.Color(pal.folhas[(i+Math.floor(i/4))%3]).lerp(new T.Color(eco.tomSecundario&&i%3===0?eco.tomSecundario:eco.tom),.35).getHexString():pal.folhas[(i+Math.floor(i/4))%3],forma:eco&&acaso(n+111)<.68?eco.forma:Math.floor(acaso(n+11)*3)});
  }
  if(!cobre&&!forja&&!costa&&!brejo&&!campo.aberto)for(const t of campo.pontes){
    for(const lado of [-1,1]){
      const trans=t+lado*2.01;
      const meio=campo.horizontal?-campo.secao(trans,0).banda:-campo.secao(0,trans).banda;
      for(let i=-7;i<=7;i++){
        const d=(i/7)*(campo.margem+.37),x=campo.horizontal?trans:meio+d,y=campo.horizontal?meio+d:trans;
        const h=altura(x,y);
        // A faixa de pedra sustenta o parapeito; apenas os encontros descem ao rio.
        for(let j=0;j<3;j++)pedra(x,y,h+.13-j*.14,campo.horizontal?.25:.36,campo.horizontal?.36:.25,.132,1400+i+j+lado);
        if(Math.abs(i)>4)pedra(x,y,h-.37,.38,.38,.53,2400+i+lado);
      }
    }
  }
  if(!cratera&&!ossadas&&!pomar&&!espelhos&&!recife&&!trovao&&!bosque&&!esporos&&!biblioteca&&!cinza&&!vidro&&campo.marco?.tipo==="rotunda"){
    for(const c of campo.obstaculos){
      if(cobre){
        const h=altura(c.x,c.y);
        for(let j=0;j<4;j++){
          pedra(c.x,c.y,h+.04+j*.12,.46-j*.044,.46,.143,16700+c.i+j,c.i*.17);
          tijolos[tijolos.length-1].cor=["#685240","#886f58","#59715d","#b18458"][j];
        }
        continue;
      }
      if(forja){
        const h=altura(c.x,c.y);
        for(let j=0;j<3;j++){
          pedra(c.x,c.y,h+.04+j*.104,.53-j*.068,.46,.127,16300+c.i+j,-c.i*.47);
          tijolos[tijolos.length-1].cor=["#4a5954","#527066","#9b734f"][j];
        }
        continue;
      }
      if(sal){
        const h=altura(c.x,c.y),n=13400+c.i;
        for(let j=0;j<2+Math.floor(acaso(n)*4);j++){
          pedra(c.x,c.y,h+.046+j*.112,.48-j*.032,.42-j*.023,.129,n+j,-c.i*.33);
          tijolos[tijolos.length-1].cor=["#9e8287","#c1a595","#d8c6b0","#b39890"][(j+c.i)%4];
        }
        continue;
      }
      if(jardim&&c.i===40){
        const acento=local(c.x,c.y,campo.altura(c.x,c.y)-.022);
        arvores.push({x:acento.x,y:acento.y,z:acento.z,altura:1.62,giro:.37,tom:"#8e8e4c",forma:2});
        continue;
      }
      const chão=altura(c.x,c.y);
      const alturaRuina=Math.sin(c.i*.48+acaso(3805)*6)*1.8+Math.sin(c.i*.84+acaso(3812)*4);
      const q=jardim?Math.max(1,Math.round(4+alturaRuina+acaso(3800+c.i))):2+Math.floor(acaso(3800+c.i)*5);
      const giro=-c.i*Math.PI/15;
      if(jardim){
        // Embasamento, fiadas em junta desencontrada e capitel irregular.
        const a=c.i*Math.PI/15, nx=Math.cos(a), ny=Math.sin(a);
        pedra(c.x,c.y,chão+.056,.48,.47,.16,11200+c.i*11,giro);
        for(let j=0;j<q;j++){
          const n=11201+c.i*11+j, desloc=(acaso(n)-.5)*.065;
          pedra(c.x+ny*desloc,c.y-nx*desloc,chão+.165+j*.129,.41+acaso(n+1)*.051,.35+acaso(n+2)*.084,.135,n,giro+.058*(acaso(n+3)-.5));
        }
        if(c.i%4===0&&q>1){
          for(let j=0;j<q;j++){
            const n=23400+c.i*19+j;
            const px=c.x+nx*.23+ny*(.09*Math.sin(j*.91+c.i));
            const py=c.y+ny*.23-nx*(.09*Math.sin(j*.91+c.i));
            folhagens.push({x:px,y:py,h:chão+.124+j*.101,a:.20+.11*acaso(n),b:.21,c:.13,cor:pal.folhas[(c.i+j)%3],g:-a});
          }
        }
        continue;
      }
      for(let j=0;j<q;j++){
        pedra(c.x,c.y,chão+.09+j*.13,.45,.43,.129,11200+c.i*9+j,giro);
        if(mina)tijolos[tijolos.length-1].cor=["#54483a","#6e5d49","#847255","#493f32"][(c.i*9+j)%4];
      }
      if(c.i%3===0)folhagens.push({x:c.x,y:c.y,h:chão+.10+q*.13,a:.23,b:.2,c:.035,cor:pal.musgo});
    }
    const {x,y}=campo.marco;
    // O piso do claustro é raso e repousa no terreno amostrado pelos peões.
    if(jardim){
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12, raio=i%2===0?.74:1.38;
        const xx=x+Math.cos(a)*raio, yy=y+Math.sin(a)*raio;
        const z=campo.solo(xx,yy,.18);
        if(z===undefined||acaso(50320+i)<.17)continue;
        const paleta=["#a79c83","#827c68","#7a7f59","#ad9e7c"];
        lajesDoJardim.push({x:xx,y:yy,h:z-.008,a:.18+acaso(50800+i)*.16,b:.22,c:.062,g:-a,cor:paleta[i%4]});
      }
    }
    for(let i=0;i<18;i++){
      if(jardim&&acaso(50901+i)<.23)continue;
      const a=i*Math.PI/9;
      const xx=x+Math.cos(a)*1.1, yy=y+Math.sin(a)*1.1;
      pedra(xx,yy,altura(xx,yy)+.026,.30,.34,.046,13000+i,-a);
    }
  }else if(cobre&&campo.marco){
    const {x,y}=campo.marco,h=altura(x,y);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,xx=x+Math.cos(a)*.69,yy=y+Math.sin(a)*.69;
      pedra(xx,yy,h+.052,.46,.31,.16,8620+j,-a);
      tijolos[tijolos.length-1].cor=j%2===0?"#74614f":"#59705f";
      for(let k=0;k<4;k++)if(j%3!==0||k<2){
        pedra(xx,yy,h+.17+k*.12,.25,.26,.141,8630+j*4+k,-a);
        tijolos[tijolos.length-1].cor=["#7f6954","#866441","#596c60","#af8057"][k];
      }
    }
  }else if(!cratera&&!ossadas&&!pomar&&!espelhos&&!recife&&!trovao&&!bosque&&!esporos&&!biblioteca&&!cinza&&!vidro&&campo.marco){
    const {x,y}=campo.marco,piso=altura(x,y);
    for(let i=0;i<10;i++)for(let k=0;k<12;k++){
      if(i>5&&k>8)continue;
      const a=(k+.22*(i%2))*Math.PI/6;
      pedra(x+Math.cos(a)*.86,y+Math.sin(a)*.86,piso+.09+i*.15,.48,.46,.146,13000+i*12+k,-a);
    }
  }
  if(jardim){
    // Flores do Jardim brotam em pequenos grupos junto às lajes, sem tapar as rotas.
    for(let i=0;i<104;i++){
      const x=1.7+24.7*acaso(14000+i*7),y=1.55+14.84*acaso(14001+i*7);
      const alturaFlor=campo.solo(x,y,.28);
      if(alturaFlor===undefined||campo.classe(x,y)!=="terra")continue;
      if(![campo.classe(x+.75,y),campo.classe(x-.75,y),campo.classe(x,y+.74),campo.classe(x,y-.74)].includes("trilha"))continue;
      for(let j=0;j<5;j++){
        const xx=x+(acaso(14100+i+j*171)-.5)*.43,yy=y+(acaso(15000+i+j*123)-.5)*.41,z=campo.solo(xx,yy);
        if(z===undefined)continue;
        folhagens.push({x:xx,y:yy,h:z-.004,a:.19,b:.19,c:.16,cor:j%3?"#7e984c":"#a6aa53",g:j});
        const c=j%2?"#b67857":"#c3b864";
        luzes.push({x:xx,y:yy,h:z+.072,a:.073,b:.075,c:.053,cor:c,g:j});
      }
    }
  }
  // Marcadores baixos ajudam a ler o caminho sem invadir o corredor dos jogadores.
  for(let i=0;i<36;i++){
    const n=6600+i*7,x=1+26*acaso(n),y=1+16*acaso(n+1),h=altura(x,y);
    if(cratera||ossadas||pomar||espelhos||recife||trovao||bosque||esporos||cobre||cinza||campo.classe(x,y)!=="terra")continue;
    folhagens.push({x,y,h:h-.011,a:.29,b:.27,c:.13,cor:pal.folhas[i%3],g:i});
    if(i%4===0)folhagens.push({x:x+.16,y:y+.12,h:h-.015,a:.13,b:.13,c:.10,cor:pal.luz});
  }
  const o=pedraIrregularCampo();
  const b=continuo?lajeJardim():new T.BoxGeometry(1,1,1);
  function lote(geo:T.BufferGeometry,pecas:Caixa[],emissivo=false,vertexColors=false,pedraMaterial=false){
    const mat=new T.MeshStandardMaterial({vertexColors,roughness:.86,side:T.DoubleSide,emissive:emissivo?pal.luz:"#000000",emissiveIntensity:emissivo?.44:0});
    if(pedraMaterial&&jardim)aplicarPedra?.(mat);
    const obj=new T.InstancedMesh(geo,mat,pecas.length),d=new T.Object3D();
    pecas.forEach((p,i)=>{
      d.position.copy(local(p.x,p.y,p.h));d.scale.set(p.a/X.escala,p.c,p.b/X.escala);
      d.rotation.set(0,p.g??0,0);d.updateMatrix();obj.setMatrixAt(i,d.matrix);obj.setColorAt(i,asColor(p.cor));
    });
    obj.computeBoundingSphere();g.add(obj);
  }
  if(jardim)tijolos.push(...calcadaDasPontesJardim(campo));
  lote(b,tijolos,false,false,true);
  if(lajesDoJardim.length)for(let k=0;k<3;k++){
    const gLaje=lajeJardim();
    const pos=gLaje.getAttribute("position");
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j), z=pos.getZ(j);
      pos.setXYZ(j,x*(.88+.16*Math.sin(z*11+k)),pos.getY(j)+.09*Math.cos(6*x+z*7+k),z+.078*Math.sin(x*8+k));
    }
    gLaje.computeVertexNormals();lote(gLaje,lajesDoJardim.filter((_,i)=>i%3===k),false,false,true);
  }
  if(brejo&&!campo.aberto){
    const mudas=taboasBrejo(campo),fibras:Caixa[]=[];
    for(const m of mudas)fibras.push({x:m.x,y:m.y,h:m.h,a:.56,b:.46,c:m.altura,g:m.giro,cor:"#a3ad72"});
    lote(geometriaTaboaBrejo(),fibras,false,true);
  }
  if(eco)for(const [i,f] of folhagens.entries()){f.cor="#"+new T.Color(f.cor).lerp(new T.Color(eco.tomSecundario&&i%4===0?eco.tomSecundario:eco.tom),.24).getHexString();f.a*=eco.altura;f.b*=eco.altura;f.c*=eco.altura;}
  lote(o,rochas);lote(touceiraCampo(),folhagens);if(luzes.length)lote(o,luzes,true);
  g.add(montarArvoresCampo(arvores,estilo,jardim,geada,brejo));
  const geos:Record<FormaCampo,()=>T.BufferGeometry>={
    bloco:()=>new T.BoxGeometry(1,1,1),
    cilindro:()=>new T.CylinderGeometry(.5,.5,1,9),
    copa:()=>new T.DodecahedronGeometry(.56,1),
    cristal:()=>new T.OctahedronGeometry(.59),
    cone:()=>new T.ConeGeometry(.5,1,9),
    aro:()=>new T.TorusGeometry(.39,.11,7,14),
  };
  const pilhas=new Map<string,{tipo:FormaCampo;luz:boolean;pecas:ObjetoCampo[]}>();
  for(const m of [...(referencia||eclipse||brejo||costa||mina||sal||forja||vidro||cinza||cobre||biblioteca||esporos||bosque||trovao||recife||espelhos||pomar||ossadas||cratera?[]:marcos),...(bosque||trovao||recife||espelhos||pomar||ossadas||cratera?[]:enfeites),...(brejo?passarelasBrejo(campo):costa?travessiasCosta(campo):mina?trilhosMina(campo):[])]){
    const chave=m.forma+":"+Boolean(m.luz);
    if(!pilhas.has(chave))pilhas.set(chave,{tipo:m.forma,luz:Boolean(m.luz),pecas:[]});
    pilhas.get(chave)!.pecas.push(m);
  }
  for(const {tipo,luz,pecas} of pilhas.values()){
    const geo=geos[tipo]();geo.computeBoundingBox();
    const vertices=geo.getAttribute("position");
    const mat=new T.MeshStandardMaterial({roughness:tipo==="cristal"?.38:.89,metalness:tipo==="aro"?.40:.05,
      emissive:luz?pal.luz:"#000000",emissiveIntensity:luz?.31:0,side:T.DoubleSide});
    const corpo=new T.InstancedMesh(geo,mat,pecas.length),d=new T.Object3D();
    pecas.forEach((m,i)=>{
      d.position.copy(local(m.x,m.y,0));
      d.rotation.set(0,m.giro??0,m.inclinar??0);d.scale.set(m.w/X.escala,m.h,m.d/X.escala);d.updateMatrix();
      const mat=d.matrix.elements;
      let menor=Infinity;
      for(let k=0;k<vertices.count;k++)menor=Math.min(menor,mat[1]*vertices.getX(k)+mat[5]*vertices.getY(k)+mat[9]*vertices.getZ(k));
      d.position.y=m.base-menor;d.updateMatrix();
      corpo.setMatrixAt(i,d.matrix);corpo.setColorAt(i,asColor(m.cor));
    });
    corpo.computeBoundingSphere();g.add(corpo);
  }
  if(referencia){
    const {marco,largura,altura}=referencia;
    const escala=Math.min(2.13/Math.max(.2,largura),1.58/Math.max(.2,altura),1.18);
    marco.scale.setScalar(escala);
    const piso=continuo?baseSolidaJardim(campo,xVista,yVista):baseFirmeWilddraw(campo,xVista,yVista)??BASE_PAISAGEM_WILDDRAW;
    if(continuo){
      const assento=Math.min(piso,baseSolidaJardim(campo,xVista-.9,yVista-.5),baseSolidaJardim(campo,xVista+.9,yVista+.5));
      marco.position.copy(local(xVista,yVista,assento-.023));
    }else{
      const platGeo=new T.CylinderGeometry(1.21,1.43,.56,12);
      platGeo.scale(1,.98,.85);
      const apoio=new T.Mesh(platGeo,new T.MeshStandardMaterial({color:pal.pedra,roughness:.97}));
      apoio.position.copy(local(xVista,yVista,piso+.24));g.add(apoio);
      marco.position.copy(local(xVista,yVista,piso+.494));
    }
    marco.rotation.y=(campo.acaso(46789)-.5)*.26;
    marco.name="marco-modelado-da-maquete";
    g.add(marco);
  }
  return g;
}

function lajeJardim(){
  const forma=new T.Shape();
  forma.moveTo(-.49,-.38);forma.lineTo(-.42,-.47);forma.lineTo(.38,-.49);
  forma.lineTo(.48,-.34);forma.lineTo(.44,.38);forma.lineTo(.32,.47);forma.lineTo(-.40,.44);
  forma.lineTo(-.51,.29);forma.closePath();
  const g=new T.ExtrudeGeometry(forma,{depth:.75,bevelEnabled:true,bevelThickness:.115,bevelSize:.045,bevelSegments:1,steps:1});
  g.translate(0,0,-.375);g.rotateX(-Math.PI/2);
  return g;
}
export function animarCampoWilddraw(grupo:T.Object3D|undefined,segundos:number,intensidadeClima=1){
  animarClimaVisualSubBiomaWilddraw(grupo,segundos,intensidadeClima);
  const rio=grupo?.getObjectByName("rio-do-campo") as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined;
  if(rio)rio.material.uniforms.tempo.value=segundos;
}

function geometriaTaboaBrejo(){
  const v:number[]=[],c:number[]=[],tom=new T.Color();
  const tri=(p:number[],t:string)=>{v.push(...p);tom.set(t);for(let i=0;i<3;i++)c.push(tom.r,tom.g,tom.b);};
  for(let i=0;i<9;i++){
    const a=i*2.399,r=.19+((i*13)%9)*.023,h=.48+(i%3)*.18,dx=Math.cos(a),dz=Math.sin(a);
    const x=dx*.055,z=dz*.055,u=dx*r,w=dz*r;
    const mx=x+u*.42,mz=z+w*.42,mh=h*.72,b=.018+i%2*.008;
    const folhas=["#849357","#9fa762","#67774c"];
    const esq=[mx-dz*b,mh,mz+dx*b],dir=[mx+dz*b,mh,mz-dx*b],ponta=[x+u,h,z+w];
    tri([x,0,z,...esq,...dir],folhas[i%3]);tri([...esq,...ponta,...dir],folhas[i%3]);
    if(i%3!==0)continue;
    const tx=x+u*.27,tz=z+w*.27,ty=h+.068;
    tri([x,0,z,tx-.019,ty,tz,tx+.019,ty,tz],"#626943");
    const t=.046,cima=ty+.155;
    tri([tx-t,ty,tz,tx+t,ty,tz,tx+.031,cima,tz],"#735136");
    tri([tx-t,ty,tz,tx+.031,cima,tz,tx-.031,cima,tz],"#947152");
    tri([tx,ty,tz-t,tx,ty,tz+t,tx,cima,tz+.031],"#755338");
    tri([tx,ty,tz-t,tx,cima,tz+.031,tx,cima,tz-.031],"#917354");
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(v,3));
  g.setAttribute("color",new T.Float32BufferAttribute(c,3));
  g.computeVertexNormals();
  return g;
}
