import * as T from "three";
import { TRANSFORMACAO_WILDDRAW as X } from "./mapaPartidaWilddraw";
import { estruturasDaForja, placasDaForja, passarelasDaForja } from "./ornamentosForjaWilddraw";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";

const ferro="#3b4e4a",ferroClaro="#65716a", cobre="#a76f48",bronze="#ad8b5b", oxido="#417365",fenda="#253733", pedra="#555950";

export function montarForjaSubmersa(campo:CampoPartidaWilddraw,bases:ReturnType<typeof estruturasDaForja>){
  const grupo=new T.Group();grupo.name="forja-submersa-procedural";
  const lotes=[false,true].map(()=>({v:[] as number[],n:[] as number[],c:[] as number[]}));
  const mover=new T.Matrix4(), cor=new T.Color();
  function gravar(geo:T.BufferGeometry,matriz:T.Matrix4,tom:string,luz=false){
    geo.applyMatrix4(matriz);
    const semIndice=geo.index?geo.toNonIndexed():geo, pos=semIndice.getAttribute("position"),norm=semIndice.getAttribute("normal");
    const lote=lotes[luz?1:0];cor.set(tom);
    for(let i=0;i<pos.count;i++){
      lote.v.push(pos.getX(i),pos.getY(i),pos.getZ(i));lote.n.push(norm.getX(i),norm.getY(i),norm.getZ(i));
      lote.c.push(cor.r,cor.g,cor.b);
    }
    semIndice.dispose();if(semIndice!==geo)geo.dispose();
  }
  type P=[number,number,number];
  const mundo=(x:number,y:number,h:number)=>new T.Vector3((x-X.x)/X.escala,h,(y-X.y)/X.escala);
  for(const m of bases){
    const k=m.escala;
    const ponto=([u,v,h]:P)=>mundo(m.x+u,m.y+v*m.frente,m.piso+h*k);
    const caixa=(u:number,v:number,h:number,w:number,d:number,H:number,tom:string)=>{
      const p=ponto([u,v,h]);gravar(new T.BoxGeometry(w/X.escala,H*k,d/X.escala),mover.makeTranslation(p.x,p.y,p.z),tom);
    };
    function tubo(caminho:P[],r:number,tom:string){
      const curva=new T.CatmullRomCurve3(caminho.map(ponto));
      gravar(new T.TubeGeometry(curva,caminho.length*5,r,9,false),mover.identity(),tom);
    }
    function corpo(inicio:P,fim:P,r1:number,r2:number,tom:string,luz=false,lados=16){
      const a=ponto(inicio),b=ponto(fim),dir=b.clone().sub(a);
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());
      const mid=a.addScaledVector(dir,.5);
      gravar(new T.CylinderGeometry(r2,r1,dir.length(),lados),mover.compose(mid,q,new T.Vector3(1,1,1)),tom,luz);
    }
    function rebites(u:number,v:number,h:number,raio:number){
      for(let j=0;j<10;j++){
        const t=j*Math.PI/5,x=u+Math.cos(t)*raio*X.escala,z=h+Math.sin(t)*raio/k;
        corpo([x,v,z],[x,v+.09,z],.023,.020,j%3===0?ferroClaro:bronze,false,6);
      }
    }
    const ent=(m.piso-m.fundo)/k;
    caixa(0,0,-ent*.48,m.rx*1.88,m.ry*1.82,ent*1.05,pedra);
    for(let j=0;j<3;j++)caixa(0,.14-j*.16,-.04-j*.06,m.rx*(1.72+j*.04),m.ry*(1.28+j*.16),.12,j%2?ferro:ferroClaro);
    if(m.tipo==="caldeira-tripla"){
      const H=1.14+m.variante*.33, u=(m.variante-.50)*.61;
      for(const s of [-1,1])caixa(u+s*.73,0,.21,.43,1.28,.54,ferro);
      corpo([u,-.85,.92],[u,.78,.92],.54,.54,oxido);
      for(const v of [-.80,-.43,.43,.78])corpo([u,v-.05,.92],[u,v+.052,.92],.565,.565,v===.78?bronze:ferro);
      corpo([u,.79,.92],[u,.88,.92],.40,.40,fenda);
      corpo([u,.88,.92],[u,.91,.92],.26,.26,"#e4894f",true);
      for(let j=-2;j<=2;j++)caixa(u+j*.20,.96,.92,.058,.12,.69,ferro);
      rebites(u,.84,.92,.47);
      // Três saídas de cobre com direções e comprimentos próprios, como a Hidra.
      for(const s of [-1,0,1]){
        const h=H+.62-Math.abs(s)*.29,dx=s*(1.43+.28*m.variante);
        tubo([[u+s*.60,-.22,1.20],[u+s*.76,-.25,h-.11],[u+dx,-.22,h],[u+dx*1.13,.10,h]],.105,cobre);
        corpo([u+dx*1.13,.06,h],[u+dx*1.16,.25,h],.15,.165,oxido);
        corpo([u+dx*1.16,.25,h],[u+dx*1.17,.265,h],.103,.103,fenda);
      }
    }else if(m.tipo==="estacao-dos-foles"){
      const h=.98+m.variante*.53;
      for(const u of [-1.63,1.55]){
        caixa(u,.10,.72,.27,1.20,1.44,ferro);
        corpo([u,-.48,.39],[u,-.48,1.49],.14,.085,oxido);
      }
      caixa(0,-.39,h+.50,3.82,.35,.16,ferroClaro);
      corpo([-1.52,0,h],[1.52,0,h],.40,.31,cobre);
      // A sequência alterna a nervura rígida e o vale do couro comprimido.
      for(let j=0;j<10;j++){
        const u=-1.34+j*.292,r=.36-j*.012+.019*Math.sin(j*.72+m.variante*4);
        corpo([u,0,h],[u+.13,0,h],r+.05,r-.015,j%2?bronze:oxido);
        corpo([u+.13,0,h],[u+.26,0,h],r-.015,r+.046,ferro);
      }
      tubo([[1.28,0,h],[1.95,0,h],[2.03,.16,.40],[2.03,.70,.30]],.109,cobre);
      tubo([[-1.28,0,h],[-1.92,0,h],[-2.02,-.12,1.98],[-2.02,.18,2.15]],.102,oxido);
    }else{
      const H=1.55+m.variante*.40;
      for(const u of [-2.33,2.33]){
        caixa(u,0,H/2,.39,1.26,H,ferro);
        caixa(u,.47,.77,.18,.17,1.48,bronze);
      }
      caixa(0,0,H,5.03,.92,.22,ferroClaro);
      const levanta=.53+m.variante*.37;
      for(let j=0;j<7;j++){
        const u=(j-3)*.58;
        caixa(u,0,levanta+.37,.51,.28,.69,j%3===0?ferro:oxido);
        caixa(u,.16,levanta+.075,.56,.105,.14,cobre);
      }
      for(const u of [-1.62,1.62]){
        corpo([u,.25,levanta+.72],[u,-.12,H],.05,.05,bronze);
        corpo([u,-.12,H-.20],[u,-.12,H+.27],.095,.11,ferro);
      }
      for(let j=-4;j<=4;j++)caixa(j*.48,.23,.089,.22,1.59,.105,ferro);
      for(const u of [-2.06,2.06])tubo([[u,-.75,.17],[u,-.34,.58],[u,.18,.39],[u,.68,.23]],.095,cobre);
    }
  }
  for(const p of passarelasDaForja(campo)){
    const a=mundo(p.x,p.y,p.h+.025),w=p.w/X.escala,d=p.d/X.escala;
    gravar(new T.BoxGeometry(w,.131,d),mover.makeTranslation(a.x,a.y,a.z),[ferro,oxido,ferroClaro][p.tipo]);
    if(p.tipo===2){
      const eixo=campo.horizontal?.095:0, outro=campo.horizontal?0:.095;
      for(const lado of [-1,1])gravar(new T.CylinderGeometry(.022,.025,.028,6),mover.makeTranslation(a.x+lado*eixo,a.y+.073,a.z+lado*outro),bronze);
    }
  }
  for(const placa of placasDaForja(campo)){
    const p=mundo(placa.x,placa.y,placa.base),v=(x:number,y:number,z:number)=>mover.makeRotationY(placa.giro).setPosition(
      p.x+x*Math.cos(placa.giro)+z*Math.sin(placa.giro),p.y+y,p.z+z*Math.cos(placa.giro)-x*Math.sin(placa.giro));
    if(placa.tipo==="grelha"){
      gravar(new T.BoxGeometry(.42,.13,.37),v(0,.004,0),fenda);
      for(let j=-3;j<=3;j++)gravar(new T.BoxGeometry(.034,.03,.37),v(j*.054,.082,0),j%2?ferroClaro:oxido);
    }else{
      gravar(new T.CylinderGeometry(.17,.18,.13,14),v(0,0,0),ferro);
      const aro=new T.TorusGeometry(.123,.019,5,14);aro.rotateX(Math.PI/2);
      gravar(aro,v(0,.081,0),cobre);
      for(const j of [-1,1])gravar(new T.BoxGeometry(.028,.029,.21),v(j*.054,.075,0),oxido);
    }
  }
  lotes.forEach(({v,n,c},i)=>{
    if(!v.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(v,3));
    geo.setAttribute("normal",new T.Float32BufferAttribute(n,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(c,3));
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:.28,
      emissive:i?"#de681e":"#000000",emissiveIntensity:i?.84:0});
    grupo.add(new T.Mesh(geo,mat));
  });
  return grupo;
}
