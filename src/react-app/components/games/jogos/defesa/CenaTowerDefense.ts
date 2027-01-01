import { criarPosNordRender } from "../../render/posNordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { LUZ_DEFESA,pixelsHaloDefesa,pixelsSombraDefesa,pixelsNevoaDefesa,TAM_HALO_DEFESA,TAM_SOMBRA_DEFESA,TAM_NEVOA_DEFESA,pulsoLuzDefesa } from "./luzDefesa";
import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { CORES_CABELO, PELES } from "@/react-app/utils/avatar";
import { ALTURA, BASE, ESTRADA, LARGURA, PONTOS_OBRA, VIDA_BASE, distEstrada, type EstadoDefesa, type TipoInimigo, type TipoTorre } from "@/react-app/utils/games/defesa";
import { CORES_JOGADORES } from "../../central/sprites";
import type { VagaJogo } from "../../comum/MolduraPartida";
import type { MapaDefesa } from "./motorDefesa";

type Pos = {x:number;y:number};
const VISTA = .86;
const Z = (y:number) => y/VISTA;
const CORES = {
  campo:{fundo:"#142e3f",solo:["#45665b","#4e7160","#526f5d","#3e6358"],estrada:"#b89b68",borda:"#805f49",muro:"#5a8190",contraste:"#a1b69e",foco:"#f8d281",planta:"#65a47e",pedra:"#576775",ambiente:"#d2efdc"},
  vulcao:{fundo:"#21162a",solo:["#513a44","#59414a","#483641","#65434c"],estrada:"#ae6d55",borda:"#71394c",muro:"#755d76",contraste:"#b1888a",foco:"#ff9b5b",planta:"#cb6c62",pedra:"#665662",ambiente:"#f7c0c6"},
  gelo:{fundo:"#172c43",solo:["#658da8","#739bb3","#7694af","#62849f"],estrada:"#647f9c",borda:"#425675",muro:"#6895ac",contraste:"#c6e5ea",foco:"#92efff",planta:"#93e7ed",pedra:"#6db7cf",ambiente:"#bce4ff"},
} as const;
const TOM_TORRE:Record<TipoTorre,string>={flecha:"#74dbac",canhao:"#ffa170",gelo:"#77eaff"};
const TOM_INIMIGO:Record<TipoInimigo,string>={normal:"#c65771",rapido:"#dfa761",blindado:"#71869e",chefe:"#b981e6"};

export function posicaoDefesa(atual:Pos,anterior:Pos|undefined,alfa:number){
  if(!anterior||Math.abs(atual.x-anterior.x)+Math.abs(atual.y-anterior.y)>2)return atual;
  return {x:T.MathUtils.lerp(anterior.x,atual.x,alfa),y:T.MathUtils.lerp(anterior.y,atual.y,alfa)};
}

export function criarCenaTowerDefense(caixa:HTMLElement,hud:HTMLCanvasElement,vagas:VagaJogo[],mapa:MapaDefesa) {
  const recurso=criarNordRender({alpha:false,antialias:true,powerPreference:"low-power",sombras:false,exposicao:1.13,orcamentoPixels:1_130_000,escalaMaxima:1.54});
  if(!recurso)return null;
  const nord=recurso,tela=nord.tela,c=CORES[mapa];
  tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const cena=new T.Scene();cena.background=new T.Color(c.fundo);
  const cam=new T.OrthographicCamera(-LARGURA/2,LARGURA/2,ALTURA/2,-ALTURA/2,.1,170);
  const alvo=new T.Vector3(LARGURA/2,0,Z(ALTURA/2));
  cam.position.copy(alvo).add(new T.Vector3(0,VISTA*62,Math.sqrt(1-VISTA*VISTA)*62));cam.lookAt(alvo);
  const clima=LUZ_DEFESA[mapa],luz=new T.DirectionalLight(clima.chave,clima.forca),recorte=new T.DirectionalLight(clima.recorte,1.28);
  luz.position.set(-8,21,18);recorte.position.set(LARGURA,14,-4);
  cena.add(luz,recorte,new T.HemisphereLight(clima.ambiente,clima.terra,1.40));

  const posRender=criarPosNordRender(nord,cena,cam,"media",{cor:clima.cor,vinheta:{forca:.075,suavidade:.65},bloom:{forca:.11,raio:.18,limiar:1.1}});
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* opcional */}
  const aplicarNivel=(n:NivelQualidade)=>{const p=PERFIS[n];nord.definirPerfil({...p,sombras:false,orcamentoPixels:Math.min(1_130_000,p.orcamentoPixels)},cena);posRender.definirNivel(n);tela.dataset.qualidade=n;};
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);
  const textura=(dados:Uint8Array,w:number,h:number,cor=true)=>{const t=new T.DataTexture(dados,w,h);if(cor)t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;};
  const texHalo=textura(pixelsHaloDefesa(mapa),TAM_HALO_DEFESA,TAM_HALO_DEFESA),texSombra=textura(pixelsSombraDefesa(),TAM_SOMBRA_DEFESA,TAM_SOMBRA_DEFESA,false),texNevoa=textura(pixelsNevoaDefesa(mapa),...TAM_NEVOA_DEFESA);
  const plano=new T.PlaneGeometry(1,1);
  const box=new T.BoxGeometry(1,1,1),oval=new T.SphereGeometry(1,14,9),cil=new T.CylinderGeometry(1,1,1,16);
  const joia=new T.OctahedronGeometry(1),cone=new T.ConeGeometry(1,1,6),tubo=new T.CapsuleGeometry(.5,.56,4,9);
  const aro=new T.TorusGeometry(1,.065,6,32),disco=new T.CircleGeometry(1,24);
  const geos=[box,oval,cil,joia,cone,tubo,aro,disco,plano];
  const mats=new Map<string,T.MeshStandardMaterial>();
  const mat=(cor:string,metal=0,brilho=0)=>{
    const k=[cor,metal,brilho].join("/");
    let m=mats.get(k);
    if(!m){m=new T.MeshStandardMaterial({color:cor,metalness:metal,roughness:metal?.45:.77,emissive:cor,emissiveIntensity:brilho});mats.set(k,m);}
    return m;
  };
  function obj(geo:T.BufferGeometry,m:T.Material,p:T.Object3D,x:number,y:number,z:number,a:number,b:number,d:number){
    const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.scale.set(a,b,d);p.add(mesh);return mesh;
  }
  const piso=new T.Group(),decor=new T.Group(),unidades=new T.Group();
  cena.add(piso,decor,unidades);
  const borda=mat(c.borda,.31),estrada=mat(c.estrada,.11),aço=mat(c.muro,.49);
  const branco=mat("#e1edf4",.33),grafite=mat("#243547",.54),detalhe=mat(c.contraste,.31);
  const dourado=mat(c.foco,.34,.55),cristalMat=mat("#cf93f6",.25,.56);
  const sombra=new T.MeshBasicMaterial({map:texSombra,transparent:true,opacity:.58,depthWrite:false});
  const haloMat=new T.MeshBasicMaterial({map:texHalo,transparent:true,opacity:.82,depthWrite:false,blending:T.AdditiveBlending});
  const nevoaMat=new T.MeshBasicMaterial({map:texNevoa,transparent:true,opacity:.86,depthWrite:false});
  const climaGrupo=new T.Group();cena.add(climaGrupo);
  const nevoa=obj(plano,nevoaMat,climaGrupo,LARGURA/2,.077,Z(ALTURA/2),LARGURA,Z(ALTURA),1);nevoa.rotation.x=-Math.PI/2;
  for(const p of PONTOS_OBRA){const f=obj(plano,haloMat,climaGrupo,p.x,.067,Z(p.y),2.35,2.35,1);f.rotation.x=-Math.PI/2;}
  const fBase=obj(plano,haloMat,climaGrupo,BASE.x,.068,Z(BASE.y),4.2,4.2,1);fBase.rotation.x=-Math.PI/2;
  const luzBase=new T.PointLight(clima.chave,2.2,7,2);luzBase.position.set(BASE.x,2.0,Z(BASE.y));cena.add(luzBase);
  obj(box,borda,piso,LARGURA/2,-.357,Z(ALTURA/2),LARGURA,.6,Z(ALTURA));
  for(let j=0;j<ALTURA;j+=2)for(let i=0;i<LARGURA;i+=2){
    const n=(Math.imul(i+22,173) ^ Math.imul(j+13,379))>>>0;
    obj(box,mat(c.solo[(n>>3)%4],.11),piso,i+1,-.071,Z(j+1),1.987,.137,Z(1.98));
  }
  for(let i=0;i<ESTRADA.length-1;i++){
    const a=ESTRADA[i],b=ESTRADA[i+1],dx=b.x-a.x,dz=Z(b.y-a.y),len=Math.hypot(dx,dz);
    const x=(a.x+b.x)/2,z=Z((a.y+b.y)/2);
    const assento=obj(box,borda,piso,x,.013,z,len+.14,.038,1.77);
    const faixa=obj(box,estrada,piso,x,.031,z,len+.11,.034,1.40);
    assento.rotation.y=faixa.rotation.y=-Math.atan2(dz,dx);
    for(let j=.38;j<len-.29;j+=.92){
      const l=j/len;
      const traço=obj(box,detalhe,piso,a.x+l*dx,.057,Z(a.y)+l*dz,.32,.015,.055);
      traço.rotation.y=faixa.rotation.y;
    }
    obj(cil,borda,piso,b.x,.011,Z(b.y),.90,.032,.90);
    obj(cil,estrada,piso,b.x,.033,Z(b.y),.705,.032,.705);
  }
  for(const p of PONTOS_OBRA){
    obj(box,grafite,piso,p.x,.044,Z(p.y),1.22,.099,1.18);
    obj(box,aço,piso,p.x,.095,Z(p.y),.97,.050,.95);
    for(const i of [-1,1])for(const j of [-1,1]){
      obj(box,dourado,piso,p.x+i*.477,.113,Z(p.y)+j*.467,.15,.04,.122);
    }
    const selo=obj(aro,detalhe,piso,p.x,.116,Z(p.y),.41,.41,.18);
    selo.rotation.x=-Math.PI/2;
  }

  // Cenografia baixa e distante da estrada e fundações. Não acrescenta obstáculos.
  for(let k=0;k<120;k++){
    const x=.45+((k*73.753)%31.1),y=.52+((k*41.139)%18.78),z=Z(y);
    if(distEstrada(x,y)<1.27||PONTOS_OBRA.some(p=>Math.hypot(p.x-x,p.y-y)<1.03)||Math.hypot(BASE.x-x,BASE.y-y)<2.3)continue;
    const b=.14+((k*23)%11)*.015;
    if(mapa==="campo"&&k%3!==0){
      obj(cil,borda,decor,x,.13,z,.060,.27,.061);
      obj(oval,mat(c.planta,.11),decor,x,.34,z,b,.25+b*.33,b*.96);
      obj(oval,mat(c.solo[0],.11),decor,x-.11,.31,z+.09,b*.79,.196,b*.89);
    }else if(mapa==="gelo"){
      obj(joia,mat(c.planta,.25,.18),decor,x,.23,z,b,.28+b*.7,b*.79).rotation.z=(k%3-1)*.30;
      obj(joia,mat(c.pedra,.3),decor,x+.19,.13,z+.09,b*.6,.22,b*.59);
    }else{
      obj(joia,mat(c.pedra,.25),decor,x,.14,z,b*.99,.18+b*.41,b*.81).rotation.y=k*1.37;
      if(mapa==="vulcao"&&k%2===0)obj(joia,mat(c.planta,.21,.41),decor,x+.13,.08,z+.09,.095,.131,.054);
    }
  }

  const base=new T.Group();base.position.set(BASE.x,0,Z(BASE.y));cena.add(base);
  obj(box,grafite,base,0,.23,0,2.41,.43,2.5);
  obj(box,aço,base,0,.589,0,2.10,.70,2.15);
  obj(box,detalhe,base,0,.956,0,2.16,.19,2.19);
  obj(box,grafite,base,0,.522,1.09,.59,.78,.091);
  for(const i of [-1,1])for(const j of [-1,1]){
    obj(box,grafite,base,i*.88,.71,j*.88,.49,1.37,.49);
    obj(box,detalhe,base,i*.88,1.42,j*.88,.54,.16,.54);
    obj(joia,dourado,base,i*.88,1.58,j*.88,.104,.176,.11);
  }
  const baseCore=obj(joia,dourado,base,0,1.43,0,.31,.43,.31);
  const baseSinal=obj(aro,dourado,base,0,1.20,0,.493,.493,.38);baseSinal.rotation.x=-Math.PI/2;
  const danger=mat("#ff685f",.24,.64);
  const lotes:T.InstancedMesh[]=[];
  for(const p of [piso,decor]){
    const por=new Map<string,T.Mesh<T.BufferGeometry,T.Material>[]>();
    for(const f of [...p.children])if(f instanceof T.Mesh){
      const k=f.geometry.uuid+f.material.uuid,l=por.get(k)??[];l.push(f);por.set(k,l);
    }
    for(const l of por.values())if(l.length>1){
      const lote=new T.InstancedMesh(l[0].geometry,l[0].material,l.length);
      l.forEach((f,i)=>{f.updateMatrix();lote.setMatrixAt(i,f.matrix);p.remove(f);});
      lote.instanceMatrix.needsUpdate=true;p.add(lote);lotes.push(lote);
    }
  }

  const engenheiros=vagas.map(({avatar},i)=>{
    const pos=new T.Group(),rot=new T.Group(),corpo=new T.Group();cena.add(pos);pos.add(rot);rot.add(corpo);
    const tom=mat(CORES_JOGADORES[i%8],.25);
    const pele=mat(PELES[avatar.pele]??PELES.p3),cabelo=mat(CORES_CABELO[avatar.corCabelo]??CORES_CABELO.preto);
    obj(plano,sombra,pos,.07,.031,.029, .68,.60,1).rotation.x=-Math.PI/2;
    obj(aro,mat(CORES_JOGADORES[i%8],.1,.43),pos,0,.039,0,.40,.35,.40).rotation.x=-Math.PI/2;
    obj(oval,grafite,corpo,0,.43,0,.19,.21,.14);
    obj(oval,tom,corpo,0,.703,0,.25,.26,.168);
    obj(box,branco,corpo,0,.704,.173,.30,.079,.053);
    obj(box,detalhe,corpo,0,.67,-.178,.28,.32,.107);
    obj(oval,pele,corpo,0,1.012,.029,.195,.214,.172);
    if(avatar.capacete||avatar.cabelo!=="careca"){
      obj(oval,avatar.capacete?tom:cabelo,corpo,-.005,1.161,-.017,.219,.106,.177);
      if(avatar.capacete)obj(box,branco,corpo,0,1.116,.123,.367,.049,.246);
      else if(/longo|cachos|trancas|rabo|dreads/.test(avatar.cabelo))obj(oval,cabelo,corpo,0,.971,-.14,.171,.218,.103);
    }
    for(const d of [-1,1])obj(oval,grafite,corpo,d*.074,1.058,.185,.031,.029,.019);
    const membros=[-1,1].map(d=>{
      const b=new T.Group(),p=new T.Group(),joelho=new T.Group();
      b.position.set(d*.233,.875,0);b.rotation.z=d*.2;corpo.add(b);
      obj(tubo,tom,b,0,-.112,0,.144,.162,.152);
      obj(oval,pele,b,0,-.274,.032,.067,.087,.075);
      p.position.set(d*.121,.45,0);corpo.add(p);joelho.position.y=-.171;p.add(joelho);
      obj(tubo,grafite,p,0,-.091,0,.143,.139,.137);
      obj(tubo,tom,joelho,0,-.097,0,.123,.124,.128);
      obj(oval,branco,joelho,0,-.224,.056,.076,.051,.121);
      return {b,p,joelho};
    });
    const ferramenta=obj(joia,detalhe,membros[1].b,0,-.267,.121,.071,.113,.106);
    return {pos,rot,corpo,membros,ferramenta,giro:i*.41,ciclo:i*.61,ritmo:0};
  });

  type ModeloTorre={tipo:TipoTorre;grupo:T.Group;cabeca:T.Group;luces:T.Mesh[];pulso:T.Mesh;direcao:number};
  const torres=new Map<number,ModeloTorre>();
  function montarTorre(tipo:TipoTorre,ponto:number){
    const p=PONTOS_OBRA[ponto],grupo=new T.Group(),cabeca=new T.Group();unidades.add(grupo);grupo.add(cabeca);
    grupo.position.set(p.x,0,Z(p.y));cabeca.position.y=.62;
    const material=mat(TOM_TORRE[tipo],.24,.32);
    obj(cil,grafite,grupo,0,.202,0,.49,.32,.49);
    obj(cil,aço,grupo,0,.43,0,.394,.26,.394);
    obj(cil,material,grupo,0,.511,0,.396,.045,.398);
    if(tipo==="flecha"){
      // Totem de fantasia com duas aletas e gema; não representa armamento real.
      obj(box,aço,cabeca,0,.12,0,.48,.39,.47);
      for(const d of [-1,1])obj(joia,material,cabeca,d*.224,.27,0,.12,.31,.126).rotation.z=d*.27;
      obj(joia,branco,cabeca,0,.391,.16,.125,.231,.109);
    }else if(tipo==="canhao"){
      obj(oval,grafite,cabeca,0,.16,0,.33,.253,.293);
      obj(aro,material,cabeca,0,.19,.188,.242,.211,.62);
      obj(joia,material,cabeca,0,.209,.223,.135,.136,.149);
      for(const d of [-1,1])obj(box,aço,cabeca,d*.242,.09,-.034,.12,.244,.31);
    }else{
      obj(joia,material,cabeca,0,.273,.055,.236,.395,.226);
      for(const d of [-1,1])obj(joia,branco,cabeca,d*.20,.145,.069,.079,.215,.082).rotation.z=d*.28;
    }
    const luces=Array.from({length:3},(_,i)=>obj(box,dourado,grupo,(i-1)*.155,.168,.504,.094,.105,.069));
    const pulso=obj(aro,material,grupo,0,.116,0,.498,.498,.23);pulso.rotation.x=-Math.PI/2;
    const t={tipo,grupo,cabeca,luces,pulso,direcao:0};torres.set(ponto,t);return t;
  }

  const inimigos=new Map<number,{tipo:TipoInimigo;base:T.Group;corpo:T.Group;patas:T.Mesh[];lento:T.Mesh}>();
  function montarInimigo(tipo:TipoInimigo,id:number){
    const base=new T.Group(),corpo=new T.Group();unidades.add(base);base.add(corpo);
    const m=mat(TOM_INIMIGO[tipo],.22),olho=mat("#ffd1ab",.18,.65);
    const chefe=tipo==="chefe",blindado=tipo==="blindado",rapido=tipo==="rapido";
    obj(plano,sombra,base,.04,.026,.03, .96,.78,1).rotation.x=-Math.PI/2;
    obj(oval,m,corpo,0,.364,0,.399,.319,.335);
    obj(oval,blindado?grafite:m,corpo,0,.441,.277,.298,.225,.169);
    for(const d of [-1,1]){
      obj(oval,olho,corpo,d*.10,.502,.423,.045,.047,.026);
      if(chefe||blindado){
        obj(joia,aço,corpo,d*.311,.494,-.02,.21,.235,.229);
        obj(cone,chefe?branco:detalhe,corpo,d*.26,.735,.05,.092,chefe?.32:.225,.091).rotation.z=d*-.25;
      }else if(rapido)obj(joia,m,corpo,d*.245,.64,-.06,.101,.19,.105).rotation.z=d*-.48;
    }
    const patas=[-1,1].map(d=>obj(oval,grafite,corpo,d*.211,.111,.09,.147,.099,.211));
    if(chefe)obj(joia,olho,corpo,0,.706,-.04,.146,.166,.125);
    const lento=obj(aro,mat("#a3efff",.18,.51),base,0,.046,0,.46,.46,.35);lento.rotation.x=-Math.PI/2;
    const item={tipo,base,corpo,patas,lento};inimigos.set(id,item);return item;
  }

  const cristais=new Map<number,T.Group>(),balas:T.Mesh[]=[];
  let wCss=1,hCss=1;
  function zerar(){
    unidades.clear(); torres.clear(); inimigos.clear(); cristais.clear(); balas.length=0;
    engenheiros.forEach((a,i)=>{a.giro=i*.41;a.ciclo=i*.61;a.ritmo=0;});
  }
  aplicarNivel(qualidade.nivel);
  return {
    redimensionar(w:number,h:number){
      wCss=w;hCss=h;tela.style.width=w+"px";tela.style.height=h+"px";if(!nord.contextoPerdido()){nord.ajustar(w,h);posRender.redimensionar(w,h);}
    },
    zerar,
    desenhar(e:EstadoDefesa,antes:Pos[],inimigosAntes:Map<number,Pos>,alfa:number,dt:number,tempo:number,fim:boolean,vencedor:number|null){
      if(nord.contextoPerdido()){tela.style.display="none";return false;}
      qualidade.registrar(dt*1000,document.visibilityState==="visible");
      if(nord.ajustar(wCss,hCss,dt*1000))posRender.redimensionar(wCss,hCss);
      const pulso=pulsoLuzDefesa(tempo,1);haloMat.opacity=.60*pulso;luzBase.intensity=(qualidade.nivel==="baixa"?1.4:2.2)*pulso;
      const d=Math.max(0,Math.min(dt,.06));
      const baixo=e.vidaBase<=VIDA_BASE*.3;
      baseCore.rotation.y=tempo*(baixo?4:1.4);baseCore.material=baixo?danger:dourado;
      baseSinal.material=baixo?danger:dourado;baseSinal.scale.setScalar(.47+.045*Math.sin(tempo*(baixo?12:3.5)));
      engenheiros.forEach((a,i)=>{
        const j=e.jogadores[i];a.pos.visible=!!j;if(!j)return;
        const p=antes[i]??j,q=posicaoDefesa(j,p,alfa);
        a.pos.position.set(q.x,0,Z(q.y));
        const movimento=Math.abs(j.x-p.x)+Math.abs(j.y-p.y)>.001&&!fim;
        const ang=Math.atan2(j.mira.x,j.mira.y);
        a.giro+=Math.atan2(Math.sin(ang-a.giro),Math.cos(ang-a.giro))*(1-Math.exp(-d*22));
        a.rot.rotation.y=a.giro;
        a.ritmo=T.MathUtils.damp(a.ritmo,movimento?1:0,16,d);
        a.ciclo=(a.ciclo+d*14*a.ritmo)%(Math.PI*2);
        const balanco=Math.sin(a.ciclo)*a.ritmo, comemora=fim&&i===vencedor;
        a.corpo.position.y=Math.abs(balanco)*.071+(comemora?Math.abs(Math.sin(tempo*8))*.17:0);
        a.corpo.rotation.x=a.ritmo*.083;
        a.ferramenta.material=mat(TOM_TORRE[j.escolha],.24,.32);
        a.membros.forEach((m,k)=>{
          const s=k?balanco:-balanco;
          m.p.rotation.x=s*.72;m.joelho.rotation.x=Math.max(0,-s)*.72;
          m.b.rotation.x=comemora?-2.35:-s*.56-(k? .222:0);
        });
      });
      const ocupados=new Set<number>();
      for(const t of e.torres){
        if(!PONTOS_OBRA[t.ponto])continue;
        ocupados.add(t.ponto);
        let a=torres.get(t.ponto);
        if(a&&a.tipo!==t.tipo){a.grupo.removeFromParent();a=undefined;}
        a??=montarTorre(t.tipo,t.ponto);
        const alvo=Math.PI/2-t.mira;
        a.direcao+=Math.atan2(Math.sin(alvo-a.direcao),Math.cos(alvo-a.direcao))*(1-Math.exp(-d*18));
        a.cabeca.rotation.y=a.direcao;
        a.luces.forEach((l,i)=>{l.visible=i<t.nivel;});
        const acao=t.recarga>0?Math.max(0,1-(e.passo%18)/18):0;
        a.pulso.scale.setScalar(.50+.027*t.nivel+.028*acao*Math.sin(tempo*14));
      }
      for(const [i,a] of torres)if(!ocupados.has(i)){a.grupo.removeFromParent();torres.delete(i);}
      const vivos=new Set<number>();
      for(const i of e.inimigos){
        vivos.add(i.id);
        let b=inimigos.get(i.id);
        if(b&&b.tipo!==i.tipo){b.base.removeFromParent();b=undefined;}
        b??=montarInimigo(i.tipo,i.id);
        const p=posicaoDefesa(i,inimigosAntes.get(i.id),alfa);
        b.base.position.set(p.x,0,Z(p.y));b.base.scale.setScalar(i.tipo==="chefe"?1.46:i.tipo==="rapido"?.84:1);
        const alvo=ESTRADA[i.trecho+1]??BASE;
        b.corpo.rotation.y=Math.atan2(alvo.x-i.x,alvo.y-i.y);
        b.lento.visible=i.lentoAte>e.passo;
        const run=Math.sin(tempo*(i.tipo==="rapido"?16:i.tipo==="chefe"?6:10)+i.id*.44);
        b.corpo.position.y=Math.abs(run)*.067;
        b.patas.forEach((p,k)=>{p.position.z=.07+(k?run:-run)*.13;});
      }
      for(const [id,b] of inimigos)if(!vivos.has(id)){b.base.removeFromParent();inimigos.delete(id);}
      const colecao=new Set<number>();
      for(const c of e.cristais){
        colecao.add(c.id);
        let a=cristais.get(c.id);
        if(!a){
          a=new T.Group();unidades.add(a);cristais.set(c.id,a);
          obj(joia,cristalMat,a,0,0,0,.22,.37,.22);
          obj(joia,branco,a,.08,.093,.078,.048,.203,.032);
        }
        a.position.set(c.x,.40+Math.sin(tempo*4+c.id)*.10,Z(c.y));a.rotation.y=tempo*2.14+c.id;
      }
      for(const [id,a] of cristais)if(!colecao.has(id)){a.removeFromParent();cristais.delete(id);}
      e.balas.forEach((b,k)=>{
        balas[k]??=obj(oval,dourado,unidades,0,0,0,.099,.1,.099);
        balas[k].position.set(b.x,.35,Z(b.y));balas[k].visible=true;
      });
      for(let k=e.balas.length;k<balas.length;k++)balas[k].visible=false;
      const ok=posRender.desenhar();tela.style.display=ok?"":"none";return ok;
    },
    destruir(){
      zerar();lotes.forEach(l=>l.dispose()); geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());sombra.dispose();haloMat.dispose();nevoaMat.dispose();texHalo.dispose();texNevoa.dispose();texSombra.dispose();posRender.destruir();
      nord.destruir();
    },
  };
}
