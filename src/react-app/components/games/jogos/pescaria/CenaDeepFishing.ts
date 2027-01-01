import { criarPosNordRender } from "../../render/posNordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { LUZ_PESCARIA,feixesPescaria } from "./luzPescaria";
import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { CORES_CABELO, PELES } from "@/react-app/utils/avatar";
import { LH, LW, O2_MAX, PEIXES, SUPERFICIE, type EstadoPescaria, type Peixe, type TipoPeixe } from "@/react-app/utils/games/pescaria";
import { CORES_JOGADORES } from "../../central/sprites";
import type { VagaJogo } from "../../comum/MolduraPartida";
import type { MarPescaria } from "./motorPescaria";

type Pos = {x:number;y:number};
const TEMAS = {
  tropical:{ceu:"#52b6dc",horizonte:"#daf6eb",raio:"#75f6e2",raso:"#126d9d",fundo:"#05243a",areia:"#b39462",barro:"#33686e",alga:"#42b79a",coral:"#fb956c"},
  entardecer:{ceu:"#854a7b",horizonte:"#f9bd89",raio:"#fee1ae",raso:"#2c6f88",fundo:"#102d52",areia:"#936150",barro:"#5b586d",alga:"#4f8e71",coral:"#f8a282"},
  abissal:{ceu:"#101433",horizonte:"#384c87",raio:"#9a9dff",raso:"#245589",fundo:"#090f2a",areia:"#3a4f7a",barro:"#142d4e",alga:"#3c8fa7",coral:"#a67bf3"},
} as const;
const FICHAS:Record<TipoPeixe,{cor:string;dorso:string;listra:string;longa:number;alta:number}> = {
  sardinha:{cor:"#c7d8e4",dorso:"#6388a4",listra:"#e5feff",longa:1.22,alta:.45},
  robalo:{cor:"#b5dc93",dorso:"#36765e",listra:"#506f61",longa:1.27,alta:.51},
  baiacu:{cor:"#ebbe67",dorso:"#aa7349",listra:"#fff1a1",longa:.89,alta:.74},
  atum:{cor:"#70add7",dorso:"#355d88",listra:"#97d9ee",longa:1.38,alta:.55},
  tubarao:{cor:"#8598bc",dorso:"#566889",listra:"#d6dce5",longa:1.43,alta:.46},
  aguaviva:{cor:"#ef85b8",dorso:"#b767bc",listra:"#f5bee3",longa:.74,alta:.61},
};
export function posicaoSub(atual:Pos,antes:Pos|undefined,alfa:number) {
  if(!antes||Math.abs(atual.x-antes.x)+Math.abs(atual.y-antes.y)>2.2)return atual;
  return {x:T.MathUtils.lerp(antes.x,atual.x,alfa),y:T.MathUtils.lerp(antes.y,atual.y,alfa)};
}
export function alturaBote(tempo:number,i:number){return SUPERFICIE+Math.sin(tempo*2+i)*.06;}

export function criarCenaDeepFishing(caixa:HTMLElement,hud:HTMLCanvasElement,vagas:VagaJogo[],mar:MarPescaria){
  const recurso=criarNordRender({alpha:false,antialias:true,powerPreference:"low-power",sombras:false,exposicao:1.12,orcamentoPixels:1_130_000,escalaMaxima:1.56});
  if(!recurso)return null;
  const nord=recurso,tela=nord.tela;tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const c=TEMAS[mar],cena=new T.Scene(),cam=new T.OrthographicCamera(0,LW,0,-LH,.1,120);
  cam.position.z=44;
  const clima=LUZ_PESCARIA[mar],sol=new T.DirectionalLight(clima.chave,2.26),reflexo=new T.DirectionalLight(clima.recorte,1.38);
  sol.position.set(-5,17,13);reflexo.position.set(LW,-8,3);
  cena.add(sol,reflexo,new T.HemisphereLight(clima.ambiente,clima.terra,1.58));
  const posRender=criarPosNordRender(nord,cena,cam,"media",{cor:clima.cor,vinheta:{forca:.055,suavidade:.68},bloom:{forca:.075,raio:.14,limiar:1.16}});
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* opcional */}
  const aplicarNivel=(n:NivelQualidade)=>{const p=PERFIS[n];nord.definirPerfil({...p,sombras:false,orcamentoPixels:Math.min(1_130_000,p.orcamentoPixels)},cena);posRender.definirNivel(n);tela.dataset.qualidade=n;};
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);
  const feixes=feixesPescaria(mar,0).map(f=>new T.Vector4(f.origem,f.largura,f.inclina,f.forca));
  const box=new T.BoxGeometry(1,1,1),oval=new T.SphereGeometry(1,18,11),cil=new T.CylinderGeometry(1,1,1,18);
  const cone=new T.ConeGeometry(1,1,6),tubo=new T.CapsuleGeometry(.5,.54,3,10),joia=new T.OctahedronGeometry(1);
  const aro=new T.TorusGeometry(1,.05,7,32),disco=new T.CircleGeometry(1,40),plano=new T.PlaneGeometry(1,1);
  const formaNad=new T.Shape(); formaNad.moveTo(0,0);formaNad.lineTo(.85,.45);formaNad.lineTo(.23,-.17);formaNad.lineTo(0,0);
  const nadadeira=new T.ExtrudeGeometry(formaNad,{depth:.028,bevelEnabled:true,bevelThickness:.017,bevelSize:.016,bevelSegments:1});
  const hull=new T.Shape();
  hull.moveTo(-1.16,.26); hull.lineTo(1.16,.23);hull.quadraticCurveTo(.86,-.11,.71,-.36);hull.lineTo(-.73,-.34);hull.closePath();
  const convés=new T.ExtrudeGeometry(hull,{depth:.52,bevelEnabled:true,bevelThickness:.055,bevelSize:.041,bevelSegments:2});
  const geos:T.BufferGeometry[]=[box,oval,cil,cone,tubo,joia,aro,disco,plano,nadadeira,convés];
  const mats=new Map<string,T.MeshStandardMaterial>();
  const mat=(cor:string,metal=0,em=0,op=1)=>{
    const k=[cor,metal,em,op].join("/");
    let m=mats.get(k);
    if(!m){m=new T.MeshStandardMaterial({color:cor,metalness:metal,roughness:metal?.48:.74,emissive:cor,emissiveIntensity:em,transparent:op<1,opacity:op,depthWrite:op===1});mats.set(k,m);}
    return m;
  };
  const especiais:T.Material[]=[];
  function obj(g:T.BufferGeometry,m:T.Material,p:T.Object3D,x:number,y:number,z:number,a:number,b:number,d:number){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(a,b,d);p.add(o);return o;
  }
  const fundoMat=new T.ShaderMaterial({
    uniforms:{ceu:{value:new T.Color(c.ceu)},horizonte:{value:new T.Color(c.horizonte)},raso:{value:new T.Color(c.raso)},fundo:{value:new T.Color(c.fundo)},raio:{value:new T.Color(c.raio)},t:{value:0},superficie:{value:1-SUPERFICIE/LH},atenua:{value:clima.atenua},feixes:{value:feixes}},
    vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:[
      "varying vec2 p; uniform vec3 ceu,horizonte,raso,fundo,raio;uniform float t,superficie,atenua;uniform vec4 feixes[6];",
      "void main(){float prof=(superficie-p.y)/superficie;vec3 cor;",
      "if(prof<0.){cor=mix(horizonte,ceu,min(1.,-prof*6.));}",
      "else{float d=clamp(prof,0.,1.),luz=0.;",
      "for(int i=0;i<6;i++){vec4 f=feixes[i];float eixo=f.x+f.z*d+.012*sin(d*8.+t*.25+float(i));float largura=f.y*(1.+d*1.6);float v=abs(p.x-eixo)/largura;luz+=f.w*(1.-smoothstep(.12,1.,v));}",
      "float a=exp(-d*atenua);float caustica=pow(.5+.5*sin(p.x*90.+sin(d*17.-t*.8)*2.+t*.5),3.)*pow(.5+.5*sin(p.x*71.-d*27.+t*.64),3.);",
      "float penumbra=.024*(.5+.5*sin(p.x*22.+d*9.+t*.21));cor=mix(raso,fundo,smoothstep(0.,1.,d))+raio*(min(luz,1.)*.20*a+caustica*.095*a*a+penumbra*a);",
      "float reflexo=pow(max(0.,1.-abs(d-.006)*90.),2.);cor+=raio*reflexo*.10*(.6+.4*sin(p.x*72.+t*.7));}",
      "gl_FragColor=vec4(cor,1.);",
      "#include <colorspace_fragment>",
      "}",
    ].join("\n"),
  });
  especiais.push(fundoMat);obj(plano,fundoMat,cena,LW/2,-LH/2,-32,LW,LH,1);
  const pedra=mat(c.barro,.13),areia=mat(c.areia,.09),folha=mat(c.alga,.08,.07);
  const coral=mat(c.coral,.19,.22),espuma=mat("#c5f7ec",.12,.43,.77),branco=mat("#edfbff",.27);
  const marinho=mat("#253956",.48),ouro=mat("#e6b370",.36,.29),vidro=mat("#65cfe9",.35,.20);
  const farol=mat("#c4feeb",.21,.82),alerta=mat("#ff8668",.17,.54);
  const solMat=new T.MeshBasicMaterial({color:mar==="abissal"?"#b3c8ff":mar==="entardecer"?"#ffe7a2":"#fff2c2",toneMapped:false});
  especiais.push(solMat);
  obj(disco,solMat,cena,mar==="tropical"?9:32,mar==="abissal"?-1.66:-1.46,-20,1.25,1.25,1);
  const ondas:T.Mesh[]=[];
  for(let i=0;i<65;i++){
    ondas.push(obj(box,espuma,cena,(i+.5)*LW/65,-SUPERFICIE,-2.2,LW/65+.024,.024,.05));
  }
  const particulas:T.Mesh[]=[];
  for(let i=0;i<44;i++){
    particulas.push(obj(joia,mat(i%5===0?c.raio:"#86bacc",.13,i%5===0?.33:.06,.52),cena,0,0,-6-(i%4),.041,.048,.045));
  }

  const geografia=new T.Group(),detalhes=new T.Group(),dinamicos=new T.Group();cena.add(geografia,detalhes,dinamicos);
  const algas:{raiz:T.Group;x:number;variacao:number}[]=[];
  let assinatura="";
  function montarLeito(e:EstadoPescaria){
    assinatura=e.fundo.join("/");
    geografia.clear();detalhes.clear();algas.length=0;
    for(let i=0;i<e.fundo.length;i++){
      const y=e.fundo[i];
      if(!Number.isFinite(y))continue;
      const elev=LH-y+.28;
      obj(box,areia,geografia,i+.5,-y-elev/2,-1.05,1.017,elev,2.9);
      if(i%6!==1){
        const desloc=.57+(i%3)*.04;
        obj(box,mat(c.barro,.09,.12),geografia,i+.5,-y-desloc,.415,1.012,.067,.052);
        if(i%4===2)obj(box,mat(c.coral,.12,.13),geografia,i+.63,-y-desloc-.22,.426,.53,.052,.035);
      }
      obj(box,mat(c.areia,.04,.13),geografia,i+.5,-y-.05,.36,1.008,.105,.109);
      if(i%3===0){
        const pedraFundo=obj(oval,pedra,geografia,i+.54,-y+.39,-3.9,.66,.53+(i%4)*.13,.71);pedraFundo.rotation.z=(i%4-1.5)*.22;
      }
      if(i%4===1){
        const raiz=new T.Group();raiz.position.set(i+.51,-y,-2.6);detalhes.add(raiz);
        for(let k=0;k<3;k++){
          const l=obj(oval,folha,raiz,k*.21-.20,.43+k*.22,0,.13,.62+k*.21,.105);
          l.rotation.z=(k-1)*.30;
          obj(oval,folha,raiz,k*.2-.22,.42+k*.19,-.041,.17,.40,.095).rotation.z=(k%2?-.52:.51);
        }
        algas.push({raiz,x:i,variacao:.093+(i%3)*.025});
      }else if(i%5===2){
        for(const k of [-1,0,1]) {
          const galho=obj(tubo,coral,detalhes,i+.5+k*.14,-y+Math.abs(k*.18)+.31,-2.4,.155,.53-Math.abs(k)*.12,.12);
          galho.rotation.z=k*.38;
        }
      }
    }
  }
  const peixes=new Map<number,{tipo:TipoPeixe;base:T.Group;corpo:T.Group;cauda:T.Group;tentaculos:T.Mesh[]}>();
  function montarPeixe(p:Peixe){
    const base=new T.Group(),corpo=new T.Group(),cauda=new T.Group(),tentaculos:T.Mesh[]=[];
    dinamicos.add(base);base.add(corpo);corpo.add(cauda);
    const a=FICHAS[p.tipo],m=mat(a.cor,.18,.11),dorso=mat(a.dorso,.22,.09),listra=mat(a.listra,.23,.28);
    if(p.tipo==="aguaviva"){
      const pele=mat(a.cor,.18,.17,.72);
      obj(oval,pele,corpo,0,.27,0,.77,.53,.58);
      obj(aro,listra,corpo,0,.06,0,.59,.59,.43).rotation.x=Math.PI/2;
      for(let i=0;i<6;i++){
        const o=obj(tubo,mat(a.listra,.21,.17,.78),corpo,(i-2.5)*.212,-.44,-.1+(i%2)*.27,.078,.65+(i%3)*.14,.078);tentaculos.push(o);
      }
    }else{
      obj(oval,m,corpo,0,0,0,a.longa,a.alta,a.alta*.70);
      obj(oval,dorso,corpo,-.124,a.alta*.47,-.027,a.longa*.89,a.alta*.57,a.alta*.62);
      obj(oval,listra,corpo,.10,-a.alta*.42,.015,a.longa*.78,a.alta*.58,a.alta*.61);
      const dorsal=obj(nadadeira,dorso,corpo,-.35,a.alta*.59,.015,p.tipo==="tubarao"?1.52:.89,p.tipo==="tubarao"?1.67:.9,.77);
      dorsal.rotation.z=p.tipo==="tubarao"?.39:.17;
      const peitoral=obj(nadadeira,dorso,corpo,.045,-.05,a.alta*.62,.55,.81,.58);peitoral.rotation.z=2.84;
      cauda.position.x=-a.longa*.83;
      obj(oval,dorso,cauda,-.205,0,0,.39,.17,.14);
      for(const d of [-1,1]){
        const fin=obj(nadadeira,dorso,cauda,-.23,0,0,.82,d*(p.tipo==="tubarao"?1.2:.91),.87);fin.rotation.y=Math.PI;fin.rotation.z=d*-.27;
      }
      if(p.tipo==="baiacu"){
        for(let s=0;s<9;s++){
          const ang=s*.72;
          obj(cone,listra,corpo,Math.cos(ang)*.73,Math.sin(ang)*.62,.127,.075,.196,.083).rotation.z=ang-Math.PI/2;
        }
      }else if(p.tipo==="robalo"||p.tipo==="atum"){
        for(let i=0;i<3;i++)obj(oval,listra,corpo,-.46+i*.32,.063,a.alta*.66,.050,a.alta*.58,.025).rotation.z=-.39;
      }
      for(const d of [-1,1]){
        obj(oval,branco,corpo,a.longa*.57,a.alta*.24,d*a.alta*.53,.116,.109,.082);
        obj(oval,marinho,corpo,a.longa*.61,a.alta*.25,d*a.alta*.65,.058,.067,.049);
        obj(oval,dorso,corpo,a.longa*.74,-a.alta*.16,d*a.alta*.65,.18,.033,.018);
      }
    }
    const item={tipo:p.tipo,base,corpo,cauda,tentaculos};peixes.set(p.id,item);return item;
  }
  const tesouros=new Map<number,{base:T.Group;chama:T.Mesh}>();
  const arpoes:T.Mesh[]=[];
  const pescadores=vagas.map(({avatar},i)=>{
    const ancora=new T.Group(),sub=new T.Group(),bote=new T.Group(),piloto=new T.Group();cena.add(ancora);ancora.add(sub,bote);bote.add(piloto);
    const cor=CORES_JOGADORES[i%8],tinta=mat(cor,.31,.13),vent=mat(cor,.16,.56);
    const pele=mat(PELES[avatar.pele]??PELES.p3),cabelo=mat(CORES_CABELO[avatar.corCabelo]??CORES_CABELO.preto);
    obj(convés,tinta,bote,0,0,-.28,1,1,1);
    obj(box,marinho,bote,0,.249,-.031,2.18,.082,.56);
    obj(box,ouro,bote,0,.306,.237,1.93,.047,.061);
    obj(oval,marinho,bote,-.87,-.12,.24,.263,.11,.096);
    obj(oval,ouro,bote,.83,.028,.237,.24,.068,.075);
    piloto.position.set(-.11,.112,.20);
    obj(oval,marinho,piloto,0,.235,.013,.209,.178,.145);
    obj(oval,tinta,piloto,0,.52,0,.29,.333,.23);
    obj(box,ouro,piloto,0,.555,.222,.36,.11,.072);
    obj(oval,pele,piloto,0,.974,.043,.236,.24,.218);
    for(const d of [-1,1])obj(oval,marinho,piloto,d*.085,1.004,.247,.029,.037,.022);
    if(avatar.capacete||avatar.cabelo!=="careca"){
      obj(oval,avatar.capacete?ouro:cabelo,piloto,0,1.131,.004,.248,.129,.226);
      if(avatar.capacete)obj(box,marinho,piloto,0,1.10,.164,.43,.048,.188);
    }
    const braco=new T.Group();piloto.add(braco);braco.position.set(.21,.638,.068);
    obj(tubo,tinta,braco,.09,-.142,0,.158,.213,.156).rotation.z=.49;
    obj(oval,pele,braco,.148,-.209,.025,.066,.078,.067);
    obj(oval,marinho,sub,-.07,0,0,.92,.48,.42);
    obj(oval,tinta,sub,.061,.033,.072,.826,.428,.396);
    obj(oval,tinta,sub,-.229,.463,.003,.307,.188,.236);
    obj(cil,marinho,sub,-.36,.653,.059,.067,.263,.070);
    obj(box,tinta,sub,-.27,.794,.06,.22,.072,.133);
    obj(oval,ouro,sub,.449,.033,.316,.252,.23,.097);
    obj(oval,vidro,sub,.450,.033,.392,.200,.186,.085);
    obj(oval,branco,sub,.505,.11,.451,.06,.083,.027).rotation.z=.47;
    obj(box,branco,sub,-.217,-.139,.369,.469,.079,.047);
    const far=obj(joia,farol,sub,.795,-.086,.223,.133,.094,.091);
    const propulsor=new T.Group();sub.add(propulsor);propulsor.position.set(-.987,0,.063);
    obj(cil,marinho,propulsor,-.062,0,0,.108,.225,.108).rotation.z=Math.PI/2;
    for(let n=0;n<3;n++){
      const ang=n*Math.PI*2/3;
      obj(oval,branco,propulsor,-.13,.165*Math.sin(ang),.165*Math.cos(ang),.052,.174,.084).rotation.x=-ang;
    }
    const bolhas=Array.from({length:6},(_,k)=>obj(aro,vent,cena,0,0,.39-.015*k,.094,.094,.30));
    return {ancora,sub,bote,piloto,braco,far,propulsor,bolhas,giro:0};
  });
  let wCss=1,hCss=1;
  function zerar(){
    assinatura="";dinamicos.clear();peixes.clear();tesouros.clear();arpoes.length=0;
    pescadores.forEach(a=>{a.giro=0;});
  }
  aplicarNivel(qualidade.nivel);
  return {
    redimensionar(w:number,h:number){
      wCss=w;hCss=h;tela.style.width=w+"px";tela.style.height=h+"px";if(!nord.contextoPerdido()){nord.ajustar(w,h);posRender.redimensionar(w,h);}
    },
    zerar,
    desenhar(e:EstadoPescaria,antes:Pos[],peixesAntes:Map<number,Pos>,alfa:number,dt:number,tempo:number,fim:boolean,vencedor:number|null){
      if(nord.contextoPerdido()){tela.style.display="none";return false;}
      qualidade.registrar(dt*1000,document.visibilityState==="visible");
      if(nord.ajustar(wCss,hCss,dt*1000))posRender.redimensionar(wCss,hCss);
      if(e.fundo.join("/")!==assinatura)montarLeito(e);
      const d=Math.min(.06,Math.max(0,dt));
      fundoMat.uniforms.t.value=tempo;
      feixesPescaria(mar,tempo).forEach((f,i)=>feixes[i].set(f.origem,f.largura,f.inclina,f.forca));
      ondas.forEach((o,i)=>{
        const x=(i+.5)*LW/65;
        o.position.y=-SUPERFICIE+Math.sin(x*.90+tempo*2)*.072;
        o.rotation.z=Math.cos(x*.90+tempo*2)*.062;
      });
      algas.forEach(a=>{a.raiz.rotation.z=Math.sin(tempo*1.66+a.x)*a.variacao;});
      particulas.forEach((o,i)=>{
        o.position.x=(i*3.196+Math.sin(tempo*.86+i)*.37+LW)%LW;
        o.position.y=-SUPERFICIE-((i*7.618+LH-tempo*.34%(LH-5))%(LH-5));
      });
      const presentes=new Set<number>();
      for(const p of e.peixes){
        presentes.add(p.id);
        let a=peixes.get(p.id);
        if(a&&a.tipo!==p.tipo){a.base.removeFromParent();a=undefined;}
        a??=montarPeixe(p);
        const q=posicaoSub(p,peixesAntes.get(p.id),alfa),r=PEIXES[p.tipo].raio;
        a.base.position.set(q.x,-q.y,1.24);a.base.scale.setScalar(r);
        const gel=p.tipo==="aguaviva",agitado=p.fisgado!==null;
        a.corpo.rotation.y=gel?tempo*.47:p.dir===1?0:Math.PI;
        a.cauda.rotation.y=Math.sin(tempo*(agitado?14:9)+p.id*.58)*(agitado?.52:.34);
        a.corpo.scale.y=gel?1+Math.sin(tempo*4.3+p.id)*.083:1+Math.sin(tempo*6+p.id)*.026;
        a.tentaculos.forEach((o,i)=>{o.rotation.z=Math.sin(tempo*5.1+i*.79+p.id)*.21;});
      }
      for(const [id,a] of peixes)if(!presentes.has(id)){a.base.removeFromParent();peixes.delete(id);}
      const baus=new Set<number>();
      for(const s of e.tesouros){
        baus.add(s.id);
        let a=tesouros.get(s.id);
        if(!a){
          const base=new T.Group();dinamicos.add(base);
          const lat=mat("#965e57",.26);
          obj(box,lat,base,0,-.04,0,.80,.47,.56);
          obj(oval,lat,base,0,.162,0,.434,.196,.30);
          for(const x of [-.241,.241])obj(box,ouro,base,x,0,.291,.075,.42,.039);
          obj(box,ouro,base,0,.106,.328,.171,.147,.048);
          const chama=obj(joia,ouro,base,0,.366,.025,.069,.123,.066);
          a={base,chama};tesouros.set(s.id,a);
        }
        a.base.position.set(s.x,-s.y,1.3);a.chama.rotation.y=tempo*3+s.id;a.chama.scale.y=.12+Math.sin(tempo*4+s.id)*.064;
      }
      for(const [id,a] of tesouros)if(!baus.has(id)){a.base.removeFromParent();tesouros.delete(id);}
      pescadores.forEach((a,i)=>{
        const j=e.jogadores[i];
        const q=j?posicaoSub(j,antes[i],alfa):null;
        a.ancora.visible=!!j;
        if(!j||!q){a.bolhas.forEach(o=>{o.visible=false;});return;}
        const mergulho=e.modo==="mergulho", bob=alturaBote(tempo,i);
        const direcao=j.olhando===1?0:Math.PI;
        a.giro+=Math.atan2(Math.sin(direcao-a.giro),Math.cos(direcao-a.giro))*(1-Math.exp(-d*20));
        a.ancora.position.set(q.x,mergulho?-q.y:-bob,2.12);
        a.bote.visible=!mergulho;a.sub.visible=mergulho;
        a.bote.rotation.z=Math.sin(tempo*2.1+i)*.034;
        a.piloto.rotation.y=a.giro*.58;
        a.braco.rotation.x=j.peixe===null?-.40:-.72+j.tensao*.30;
        a.piloto.position.y=.112+(fim&&vencedor===i?Math.abs(Math.sin(tempo*7))*.13:0);
        a.sub.rotation.y=a.giro;
        a.sub.rotation.z=T.MathUtils.clamp(-j.vy*1.7,-.24,.24)*j.olhando;
        a.sub.visible=mergulho&&(j.voltaEm<=e.passo||Math.floor(e.passo/9)%2===0);
        a.propulsor.rotation.x=tempo*(18+Math.min(18,Math.hypot(j.vx,j.vy)*104));
        a.far.material=j.oxigenio<O2_MAX*.25?alerta:farol;
        a.bolhas.forEach((o,k)=>{
          const v=((tempo*.9+k/6+i*.11)%1);
          o.visible=mergulho&&j.voltaEm<=e.passo&&q.y>SUPERFICIE+.62;
          o.position.set(q.x-j.olhando*(.83+v*.91),-q.y+v*.75,.49-k*.01);
          o.scale.setScalar(.047+v*.09);
        });
      });
      e.arpoes.forEach((p,i)=>{
        arpoes[i]??=obj(oval,branco,dinamicos,0,0,1.52,.27,.067,.064);
        arpoes[i].visible=true;arpoes[i].position.set(p.x,-p.y,1.52);
      });
      for(let k=e.arpoes.length;k<arpoes.length;k++)arpoes[k].visible=false;
      const ok=posRender.desenhar();tela.style.display=ok?"":"none";return ok;
    },
    destruir(){
      geos.forEach(g=>g.dispose());
      mats.forEach(m=>m.dispose());especiais.forEach(m=>m.dispose());posRender.destruir();nord.destruir();
    },
  };
}
