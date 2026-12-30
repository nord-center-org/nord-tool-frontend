import * as T from "three";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";
import type { EcossistemaSubBiomaWilddraw } from "./ecossistemasSubBiomasWilddraw";
import { pedraIrregularCampo, touceiraCampo, montarArvoresCampo, type ArvoreCampo, type EstiloArvoreCampo } from "./arvoresCampoWilddraw";
import { calcadaDasPontesJardim, type LajeDoJardim } from "./ornamentosJardimWilddraw";
import { passarelasBrejo, taboasBrejo } from "./ornamentosBrejoWilddraw";
import { travessiasCosta } from "./ornamentosCostaWilddraw";
import { trilhosMina } from "./ornamentosMinaWilddraw";
import { BASE_PAISAGEM_WILDDRAW, baseFirmeWilddraw, type FormaCampo, type ObjetoCampo } from "./marcosCampoWilddraw";
import { baseSolidaJardim } from "./barrancoJardimWilddraw";
import type { extrairMarcoDaMaqueteWilddraw } from "./cenaBiomaWilddraw";

export type Caixa={x:number;y:number;h:number;a:number;b:number;c:number;cor:string;g?:number};
const local=(x:number,y:number,h:number)=>new T.Vector3((x-X.x)/X.escala,h,(y-X.y)/X.escala);
const asColor=(s:string)=>new T.Color(s);

export function montarAcabamentosInstanciadosWilddraw({g, campo, pal, eco, arvores, estilo, rochas, folhagens, tijolos, luzes, lajesDoJardim, marcos, enfeites, referencia, xVista, yVista, aplicarPedra, cratera, ossadas, pomar, espelhos, recife, trovao, bosque, esporos, biblioteca, cobre, cinza, vidro, forja, sal, mina, costa, brejo, eclipse, geada, jardim, continuo}: {
  g:T.Group; campo:CampoPartidaWilddraw; pal:CampoPartidaWilddraw["perfil"]; eco:EcossistemaSubBiomaWilddraw|undefined;
  arvores:ArvoreCampo[]; estilo:EstiloArvoreCampo; rochas:Caixa[]; folhagens:Caixa[]; tijolos:Caixa[]; luzes:Caixa[];
  lajesDoJardim:LajeDoJardim[]; marcos:ObjetoCampo[]; enfeites:ObjetoCampo[];
  referencia:ReturnType<typeof extrairMarcoDaMaqueteWilddraw>|false|undefined; xVista:number; yVista:number; aplicarPedra?: (m:T.MeshStandardMaterial)=>void;
  cratera:boolean; ossadas:boolean; pomar:boolean; espelhos:boolean; recife:boolean; trovao:boolean; bosque:boolean; esporos:boolean; biblioteca:boolean; cobre:boolean; cinza:boolean; vidro:boolean; forja:boolean; sal:boolean; mina:boolean; costa:boolean; brejo:boolean; eclipse:boolean; geada:boolean; jardim:boolean; continuo:boolean;
}){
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
