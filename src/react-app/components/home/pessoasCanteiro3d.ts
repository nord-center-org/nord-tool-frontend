import { lerExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import { montarAvatarPlano } from "../avatar/avatarPlanoMaquete";
import * as T from "three";
import { montarBaseAvatarBlender } from "../avatar/baseAvatarBlender.ts";
import { ligarAnimacaoAvatar, poseAnimacaoAvatar, type PoseAvatar } from "../avatar/animacaoAvatar.ts";
import { converterAvatarEmBase } from "../avatar/apresentarAvatar3d.ts";
import { avatarPadrao } from "../../utils/avatar.ts";
import { ESCALA_PESSOA_CANTEIRO } from "./escalaCanteiro.ts";

export const KIT_PESSOA_CANTEIRO = {
  engenharia: ["#ff8834","#f5e2bf"], engenheiro:["#ed901e","#f9e6ce"], mestre:["#f4a834","#fdd456"],
  eletricista:["#db841c","#60b9e3"], eletricistas:["#db841c","#60b9e3"], encanadores:["#fa9431","#4c97bc"],
  pintor:["#e3f36e","#f4d28a"], carpinteiro:["#e99f49","#ffe08b"], topografo:["#ed8345","#e8ec9d"],
  seguranca:["#ecaa22","#6bd6a0"], pedreiroCarrinho:["#f18e31","#fff0a4"], servente:["#f1a622","#f1bd55"], serventeSemCapacete:["#f1a622","#f1bd55"],
} as const;
const coresPele = ["#c89568","#a66f52","#e1b68e","#8d553a"];
const TAU = Math.PI * 2;
const unit = (n: number) => Math.min(1, Math.max(0, n));

export function montarAtoresCanteiro() {
  const em2d=lerExibicaoAvatar()==="2d";
  const box = new T.BoxGeometry(), bola = new T.SphereGeometry(1,9,7);
  const mats = new Map<string,T.MeshStandardMaterial>();
  const modelos = new Set<() => void>();
  function material(cor: string) {
    let m = mats.get(cor);
    if (!m) { m = new T.MeshStandardMaterial({ color:cor, roughness:.79 }); mats.set(cor,m); }
    return m;
  }
  function mesh(p:T.Object3D,g:T.BufferGeometry,cor:string,x:number,y:number,z:number,sx:number,sy:number,sz:number) {
    const m=new T.Mesh(g,material(cor));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m;
  }
  function cubo(p:T.Object3D,cor:string,x:number,y:number,z:number,sx:number,sy:number,sz:number) {return mesh(p,box,cor,x,y,z,sx,sy,sz);}
  function elipse(p:T.Object3D,cor:string,x:number,y:number,z:number,sx:number,sy:number,sz:number) {return mesh(p,bola,cor,x,y,z,sx,sy,sz);}
  function eixo(m:T.Mesh, ax:number,ay:number,az:number,bx:number,by:number,bz:number){
    const d=new T.Vector3(bx-ax,by-ay,bz-az);
    m.position.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);m.scale.y=d.length();m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  }
  function criarPessoa(parent:T.Group, tipo: keyof typeof KIT_PESSOA_CANTEIRO, id:number, x:number, civil = false, altura = 1) {
    const root=new T.Group();root.position.x=x;root.scale.setScalar(ESCALA_PESSOA_CANTEIRO * altura);parent.add(root);
    const corpo=new T.Group();root.add(corpo);
    const [colete,chapeu]=KIT_PESSOA_CANTEIRO[tipo], pele=coresPele[id%coresPele.length], roupa=id%2?"#344b68":"#465761";
    // Cabeça e capacete mantêm a escala e fazem pequenos gestos sem mexer no corpo todo.
    const cabeca=new T.Group();cabeca.position.set(0,1.27,0);corpo.add(cabeca);
    elipse(cabeca,"#322a23",-.026,.015,0,.139,.161,.135);
    elipse(cabeca,pele,.024,-.014,0,.134,.143,.129);
    elipse(cabeca,pele,.14,-.02,0,.038,.039,.041);
    for(const z of [-.118,.118]) elipse(cabeca,"#101724",.062,.019,z,.023,.014,.01);
    const capacete=new T.Group();cabeca.add(capacete);
    elipse(capacete,chapeu,.016,.108,0,.172,.109,.16);
    elipse(capacete,chapeu,.064,.058,0,.2,.018,.16);
    cubo(corpo,roupa,0,.865,0,.25,.37,.31);
    cubo(corpo,civil ? ["#698dc2", "#b25865", "#649771", "#b79862"][id % 4] : colete,.018,.885,0,.27,.32,.302);
    if(!civil) for(const z of [-.158,.158]) cubo(corpo,"#e7f3bd",.04,.825,z,.22,.032,.013);
    cubo(corpo,"#233747",0,.68,0,.24,.13,.275);
    const limbs=[-.118,.118].map(z=>{
      const coxa=cubo(root,roupa,0,0,z,.121,.28,.117), perna=cubo(root,roupa,0,0,z,.102,.28,.105);
      const bota=elipse(root,"#303639",0,.078,z,.123,.073,.074);
      const braco=cubo(root,roupa,0,0,z*1.7,.10,.2,.09), ante=cubo(root,pele,0,0,z*1.7,.079,.15,.074);
      return {z,coxa,perna,bota,braco,ante};
    });
    const acessorio=new T.Group();root.add(acessorio);
    acessorio.position.set(.33,.84,.21);
    if(civil){
      if(tipo==="carpinteiro"||tipo==="mestre") cubo(acessorio,"#ab815a",.02,-.05,0,.35,.28,.34);
    } else if(tipo==="engenharia"||tipo==="engenheiro"||tipo==="mestre"){
      const planta=cubo(acessorio,"#dce3c8",0,0,0,.24,.18,.025);planta.rotation.z=.16;
      cubo(acessorio,"#42758c",.022,.03,.016,.158,.009,.003);
    } else if(tipo==="eletricista"||tipo==="eletricistas"){
      elipse(acessorio,"#184b69",0,0,0,.15,.143,.084);
      elipse(acessorio,"#acb43f",0,0,.069,.087,.082,.026);
    } else if(tipo==="encanadores"){
      cubo(acessorio,"#a4bac6",.53,.08,0,1.58,.09,.09);
    } else if(tipo==="pintor"){
      cubo(acessorio,"#e2e9dc",0,-.072,0,.14,.20,.13);
      cubo(acessorio,"#ef625e",0,.027,0,.15,.026,.139);
    } else if(tipo==="carpinteiro"){
      cubo(acessorio,"#af7e53",.03,-.09,0,.79,.08,.09).rotation.z=.44;
    } else if(tipo==="servente"||tipo==="serventeSemCapacete"){
      cubo(acessorio,"#a87745",.003,-.22,0,.04,.78,.04).rotation.z=-.26;
      cubo(acessorio,"#647776",-.093,-.57,0,.19,.025,.08).rotation.z=.28;
    } else if(tipo==="pedreiroCarrinho"){
      acessorio.position.set(.57,.385,0);
      cubo(acessorio,"#8f6345",0,0,0,.58,.183,.39);
      cubo(acessorio,"#95a4a1",-.26,-.026,0,.61,.05,.096);
      elipse(acessorio,"#293b41",.28,-.15,0,.135,.135,.078);
    } else if(tipo==="topografo"){
      acessorio.position.set(.40,.35,0);
      [0,TAU/3,TAU*2/3].forEach(a=>{
        const p=cubo(acessorio,"#ac7137",0,0,0,.032,1,.032);
        eixo(p,0,.61,0, Math.cos(a)*.23,-.35,Math.sin(a)*.23);
      });
      cubo(acessorio,"#edb441",0,.64,0,.21,.085,.18);
    }
    // Public backgrounds use fictional actor presets, never a user's saved model.
    const preset=avatarPadrao((id % 17 + 17) % 17 + 1,tipo);
    const plano=em2d?montarAvatarPlano(root,{...preset,capacete:!civil},1.41):undefined;
    if(plano){corpo.visible=false;for(const {coxa,perna,bota,braco,ante} of limbs)coxa.visible=perna.visible=bota.visible=braco.visible=ante.visible=false;}
    const config = converterAvatarEmBase(preset);
    config.aparencia = { ...config.aparencia, capacete: !civil, estiloRoupa: civil ? "casual" : "obra",
      corCapacete: tipo === "engenheiro" || tipo === "engenharia" ? "branco" : "amarelo",
      calcado: civil ? "tenis" : "botina" };
    config.roupa = civil ? (["azul","vinho","verde","areia"] as const)[(id % 4 + 4) % 4] : "original";
    let modelo: ReturnType<typeof montarBaseAvatarBlender> | undefined;
    let caminhar: ReturnType<typeof ligarAnimacaoAvatar>;
    if(!plano)try {
      modelo = montarBaseAvatarBlender(config,false,true);
      const avatar = modelo.raiz;
      avatar.name = "avatar-nordtool-estudio";
      caminhar = ligarAnimacaoAvatar(avatar,true);
      if(!caminhar)throw new Error("Esqueleto do NordTool não carregado");
      avatar.scale.setScalar(.84);
      avatar.rotation.y = Math.PI / 2;
      root.add(avatar);
      corpo.visible = false;
      for (const { coxa, perna, bota, braco, ante } of limbs) {
        coxa.visible = perna.visible = bota.visible = braco.visible = ante.visible = false;
      }
    } catch {
      caminhar?.dispose();
      modelo?.dispose();
      modelo = undefined;
    }
    let quadroAnterior=-Infinity, tempoAnterior=0, fase=id*.079, intensidade=0;
    const dispose = () => {
      if (modelos.delete(dispose)) {caminhar?.dispose();modelo?.dispose();plano?.dispose();}
    };
    modelos.add(dispose);
    const atualizar = (t:number,andando:boolean,acao:string|null,marca:string|null,v:number) => {
      const a = t*TAU/ .78 + id*.19;
      const abaixa = acao==="abaixar" ? .28 : acao==="medir" ? .105 : 0;
      const f = andando ? Math.sin(a)*.022 : Math.sin(t*3+id)*.008;
      if(plano){plano.atualizar(t,andando);acessorio.rotation.z=acao==="varrer"?Math.sin(t*4)*.45:0;return;}
      if (modelo && caminhar) {
        const dt=Math.min(.10,Math.max(0,t-tempoAnterior));
        tempoAnterior=t;
        const anterior=intensidade;
        intensidade=T.MathUtils.damp(intensidade,andando?Math.min(.9,.45+v*.18):0,8,dt);
        if(!andando && intensidade<.012) intensidade=0;
        if(intensidade>0)fase+=dt*Math.min(1.34, Math.max(.7, v/1.63));
        // Around 30 samples/sec, blending back to the neutral mesh at stops.
        if((intensidade>0||anterior>0) && Math.abs(t-quadroAnterior)>=.031 || intensidade===0&&anterior>0) {
          quadroAnterior=t;
          const oficial=poseAnimacaoAvatar("caminhada",1.08+fase);
          const ossos=Object.fromEntries(Object.entries(oficial.ossos).map(([nome,[x,y,z]])=>[nome,[x*intensidade,y*intensidade,z*intensidade]])) as PoseAvatar["ossos"];
          if(intensidade===0)caminhar.repousar();else caminhar.aplicarPose({ossos});
        }
        modelo.raiz.position.y = T.MathUtils.damp(modelo.raiz.position.y,-abaixa+(.004*Math.sin(t*3+id))*(1-intensidade),10,dt);
        modelo.raiz.rotation.z = T.MathUtils.damp(modelo.raiz.rotation.z,acao==="abaixar" ? -.12 : 0,10,dt);
        acessorio.rotation.z = acao==="varrer" ? Math.sin(t*4)*.45 : andando ? Math.sin(a)*.035 : 0;
        return;
      }
      corpo.position.y = f - abaixa;
      corpo.rotation.z=andando ? Math.sin(a)*.028 : acao==="abaixar" ? -.19 : 0;
      cabeca.rotation.z = acao ? .07*Math.sin(t*4) : .018*Math.sin(t*1.92+id*2);
      capacete.visible=!civil && (tipo!=="serventeSemCapacete" || marca==="capacete");
      limbs.forEach(({z,coxa,perna,bota,braco,ante},i)=>{
        const q = ((t/.78+i*.5+id*.03)%1+1)%1;
        const apoio=.59, compasso = Math.min(.83,v*.78*apoio);
        let peX=0, peY=.082;
        if(andando){
          if(q<apoio) peX=compasso*(.5-q/apoio);
          else {const p=unit((q-apoio)/(1-apoio));peX=compasso*(-.5+p*p*(3-2*p));peY+=Math.sin(Math.PI*p)*.21;}
        }
        const quadril=.666+f-abaixa, joelhoX=peX*.47+.145+(andando?Math.max(0,Math.sin(q*TAU))*.10:0);
        const joelhoY=.388+(peY-.082)*.62-abaixa*.36;
        eixo(coxa,0,quadril,z,joelhoX,joelhoY,z);
        eixo(perna,joelhoX,joelhoY,z,peX,peY,z);
        bota.position.x=peX+.043;bota.position.y=peY;
        const onda = andando ? -Math.sin(q*TAU)*.188 : Math.sin(t*4+i)*.025;
        const gesto = acao === "carregar" || (!andando && !!acao && (i===1 || acao==="planta" || acao==="medir"));
        const cotovelo = gesto ? (.18 + Math.sin(t*5)*.06) : onda;
        const maox = gesto ? (acao==="carregar" ? .44 : acao==="apitar" ? .105 : acao==="aperto" ? .43
          : acao==="apontar" ? .49 : acao==="medir" ? .42 : acao==="planta" ? .29 : .35+Math.sin(t*4)*.12) : onda*1.55;
        const maoy = gesto ? (acao==="carregar" ? .92 : acao==="apitar" ? 1.19 : acao==="varrer" ? .63
          : acao==="aperto" ? .91+Math.sin(t*7)*.045 : acao==="acenar" ? 1.38+Math.sin(t*7)*.065
          : acao==="apontar" ? 1.12 : acao==="medir" ? 1.03 : acao==="planta" ? .91 : 1+.07*Math.sin(t*4)) : .651+Math.abs(onda)*.14;
        eixo(braco,.01,1.04+f-abaixa,z*1.7,cotovelo,.84+f-abaixa,z*1.82);
        eixo(ante,cotovelo,.84+f-abaixa,z*1.82,maox,maoy-abaixa*.65,z*1.9);
      });
      acessorio.rotation.z = acao==="varrer" ? Math.sin(t*4)*.45 : andando ? Math.sin(a)*.035 : 0;
    };
    return Object.assign(atualizar, { dispose });
  }
  return { criarPessoa, dispose() { modelos.forEach(liberar => liberar()); box.dispose(); bola.dispose(); mats.forEach(m => m.dispose()); } };
}