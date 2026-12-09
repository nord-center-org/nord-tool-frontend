import * as T from "three";
import { CENAS, ALTURA, duracaoCena, estadoNoTempo, MEMORIA_CENAS, sortearCena, type TipoAtor } from "@/react-app/utils/desfile";
import type { CenarioCanteiro } from "./cenariosCanteiro";
import { opcoesPassagem, posicaoEntrada } from "./passagensCanteiro";
import { criarMaquinaCanteiro3d } from "./maquinasCanteiro3d";

import { ESCALA_PESSOA_CANTEIRO } from "./escalaCanteiro";
import { KIT_PESSOA_CANTEIRO as kit, montarAtoresCanteiro } from "./pessoasCanteiro3d";

export function montarDesfile3d(cena3d:T.Scene, host:HTMLElement, cenario: CenarioCanteiro) {
  const atores = montarAtoresCanteiro();
  const box = new T.BoxGeometry(), bola = new T.SphereGeometry(1,9,7), cone=new T.ConeGeometry(1,1,7);
  const mats = new Map<string,T.MeshStandardMaterial>();
  const material = (cor:string) => {
    let m=mats.get(cor); if(!m){m=new T.MeshStandardMaterial({color:cor,roughness:.79});mats.set(cor,m);}
    return m;
  };
  function mesh(p:T.Object3D,g:T.BufferGeometry,cor:string,x:number,y:number,z:number,sx:number,sy:number,sz:number) {
    const m=new T.Mesh(g,material(cor));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m;
  }
  function cubo(p:T.Object3D,cor:string,x:number,y:number,z:number,sx:number,sy:number,sz:number) {return mesh(p,box,cor,x,y,z,sx,sy,sz);}
  function elipse(p:T.Object3D,cor:string,x:number,y:number,z:number,sx:number,sy:number,sz:number) {return mesh(p,bola,cor,x,y,z,sx,sy,sz);}
  type Modelo = {objeto:T.Group; atualizar:(t:number,andando:boolean,acao:string|null,marca:string|null,vel:number)=>void; escalaFala?:number; dispose?:()=>void};
  function criar(tipo:TipoAtor, id:number, civil: boolean):Modelo {
    const maquina=criarMaquinaCanteiro3d(tipo);
    if(maquina) return {objeto:maquina.objeto,escalaFala:maquina.objeto.scale.y, atualizar:(t,andando,acao)=>maquina.atualizar(t,andando,acao??undefined),dispose:maquina.dispose};
    const objeto=new T.Group();
    if(tipo==="monte"){
      const m=mesh(objeto,cone,"#a57a49",0,.12,0,.68,.28,.55);
      return {objeto,atualizar:(_t,_a,_c,marca)=>{m.visible=marca!=="oculto";m.scale.y=marca==="vazio"?.06:.28;}};
    }
    if(tipo==="cachorro"){
      elipse(objeto,"#b77944",0,.37,0,.31,.14,.127);
      const cab=new T.Group();cab.position.set(.28,.415,0);objeto.add(cab);
      elipse(cab,"#ca9058",.029,.044,0,.136,.125,.113);
      elipse(cab,"#3d2920",.134,.008,0,.041,.032,.039);
      for(const z of [-.087,.087]) elipse(cab,"#734d34",-.026,-.004,z,.054,.098,.037);
      const rabo=cubo(objeto,"#b47a43",-.31,.43,0,.044,.19,.042);
      const pernas=[-.19,.18].flatMap(x=>[-.091,.091].map(z=>{const p=new T.Group();p.position.set(x,.32,z);objeto.add(p);cubo(p,"#916036",0,-.13,0,.044,.27,.046);return p;}));
      return {objeto,atualizar:(t,andando,acao)=>{rabo.rotation.z=-.91+Math.sin(t*9)*.35;cab.rotation.z=acao==="farejar"?-.71:.05+Math.sin(t*5)*.047;
        pernas.forEach((p,i)=>{p.rotation.z=andando?Math.sin(t*12+(i===0||i===3?0:Math.PI))*.52:0;});}};
    }
    const variantes=tipo in kit ? tipo as keyof typeof kit : "servente";
    const quantos=tipo==="engenharia"?3:tipo==="encanadores"||tipo==="eletricistas"?2:1;
    const pessoas=Array.from({length:quantos},(_,i)=>atores.criarPessoa(objeto, variacoes(variantes,i),id+i,-.72*i,civil));
    return {objeto,escalaFala:ESCALA_PESSOA_CANTEIRO,atualizar:(t,andando,acao,marca,vel)=>pessoas.forEach((p,i)=>p(t-.12*i,andando,acao,marca,vel/ESCALA_PESSOA_CANTEIRO))};
  }
  function variacoes(tipo:keyof typeof kit, i:number):keyof typeof kit {
    return tipo==="engenharia" ? (["engenheiro","mestre","engenharia"] as const)[i] : tipo;
  }
  const baloes=document.createElement("div");baloes.className="nt-desfile-falas";host.append(baloes);
  let modelos:Modelo[]=[], linhas:HTMLElement[]=[];
  const passagens = opcoesPassagem(cenario).map(o=>o.cena);
  let cena = passagens[0] ?? CENAS[0];
  let recentes:string[]=[];
  let inicio=-4.9, posicaoManual: number | null = null;
  function trocar() {
    modelos.forEach(m=>{m.objeto.removeFromParent();m.dispose?.();});
    modelos=cena.atores.map((a,i)=>criar(a.tipo,i,cena.id.includes("civil-")));
    linhas=cena.atores.map(()=>{const n=document.createElement("span");n.hidden=true;return n;});
    baloes.replaceChildren(...linhas);
    modelos.forEach(m=>cena3d.add(m.objeto));
  }
  trocar();
  const v = new T.Vector3();
  return {
    passar(numero:number,t:number){
      cena = passagens[(numero-1) % passagens.length] ?? cena;
      const primeiro = cena.atores[0];
      const adiantar = primeiro ? (primeiro.atraso ?? 0) + Math.max(0,Math.abs(primeiro.x-160)-133) / primeiro.velocidade : 0;
      inicio = t - adiantar; posicaoManual = adiantar; trocar();
    },
    atualizar(t:number,reduzir:boolean,camera:T.Camera){
      if(reduzir) {t=0;}
      if(t-inicio>duracaoCena(cena)+1.0){
        recentes=[cena.id,...recentes].slice(0,MEMORIA_CENAS);cena=sortearCena(recentes,Math.random,passagens);inicio=t;posicaoManual=null;trocar();
      }
      const decorrido=reduzir ? (posicaoManual ?? 4.9) : t-inicio;
      cena.atores.forEach((a,i)=>{
        const e=estadoNoTempo(a,decorrido), m=modelos[i], fala=linhas[i];
        m.objeto.position.set((e.x-160)*.083,.15,a.faixa===1?6.42:4.75);
        m.objeto.rotation.y=a.dir===1?0:Math.PI;
        if(cena.id.startsWith("entrada-")) {
          const pos = posicaoEntrada(m.objeto.position.x,a.tipo==="engenharia");
          m.objeto.position.x=pos.x;
          m.objeto.position.z=pos.z;
          m.objeto.rotation.y=pos.rotacao;
        }
        m.atualizar(reduzir?0:t,!reduzir&&e.andando,reduzir?null:e.acao,e.marca,a.velocidade*.083);
        if(e.fala&&!reduzir){
          v.copy(m.objeto.position);v.y+=(ALTURA[a.tipo]*.055+.22)*(m.escalaFala ?? 1)+.16;v.project(camera);
          fala.hidden=v.x<-.98||v.x>.98||v.y<-.95||v.y>.95;
          if(!fala.hidden){
            if(fala.textContent!==e.fala) fala.textContent=e.fala;
            fala.style.left=((v.x+1)*50)+"%";fala.style.top=((1-v.y)*50)+"%";
          }
        }else fala.hidden=true;
      });
    },
    dispose(){modelos.forEach(m=>{m.objeto.removeFromParent();m.dispose?.();});baloes.remove();atores.dispose();box.dispose();bola.dispose();cone.dispose();mats.forEach(m=>m.dispose());},
  };
}
