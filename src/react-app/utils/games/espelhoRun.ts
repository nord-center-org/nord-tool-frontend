import { RUN_CAMPANHA, SETORES_RUN, ID_NAVES_RUN, type EstadoRun, type InimigoRun } from "./runGun.ts";

const TIPOS = ["asa","interceptor","nau"] as const;
const q = (x:number) => Math.round(x*10000);
const valor = (x:number) => x/10000;

export function quadroRun(e:EstadoRun) {
  return {
    v:2,t:e.passo,r:e.restante,s:SETORES_RUN.indexOf(e.fase),
    p:e.jogadores.map(p=>[q(p.x),q(p.y),q(p.inclinacao),p.hp,p.vidas,p.pontos,p.pulsos,p.protecao,+p.vivo,ID_NAVES_RUN.indexOf(p.nave ?? "falcao"),p.combo ?? 0,p.comboAte ?? 0]),
    n:e.inimigos.map(n=>[n.id,q(n.x),q(n.y),n.hp,n.maxHp,TIPOS.indexOf(n.tipo)]),
    b:e.balas.map(b=>[q(b.x),q(b.y),q(b.vx),q(b.vy),+b.hostil]),
    i:e.bonus.map(b=>[q(b.x),q(b.y),+(b.tipo==="pulso")]),
    o:e.pulsos.map(o=>[q(o.x),q(o.y),o.idade,o.dono]),
  };
}

function linhas(t:unknown, limite:number, largura:number): t is number[][] {
  return Array.isArray(t) && t.length<=limite && t.every(v=>Array.isArray(v) && v.length===largura
    && v.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<=2_000_000));
}
export function aplicarQuadroRun(base:EstadoRun,dados:unknown):EstadoRun|null {
  if(!dados || typeof dados!=="object")return null;
  const {v,t,r,s,p,n,b,i,o}=dados as ReturnType<typeof quadroRun>;
  if((v!==1 && v!==2) || !Number.isSafeInteger(t) || t<0 || t>RUN_CAMPANHA || !Number.isSafeInteger(r) || r<0 || r>RUN_CAMPANHA ||
    !Number.isSafeInteger(s) || !SETORES_RUN[s] || !linhas(p,8,v===1?9:12) || p.some(l=>v===2 && (!ID_NAVES_RUN[l[9]] || l[10]<0 || l[11]<0)) || p.length!==base.jogadores.length ||
    !linhas(n,21,6) || n.some(l=>!TIPOS[l[5]]||l[4]<=0) || !linhas(b,550,5) || !linhas(i,12,3) ||
    !linhas(o,64,4) || o.some(l=>l[2]<0||l[2]>36||l[3]<0||l[3]>=p.length)) return null;
  return {
    ...base,passo:t,restante:r,fase:SETORES_RUN[s],
    jogadores:p.map(([x,y,inc,hp,vidas,pontos,pulsos,protecao,vivo,nave,combo,comboAte],id)=>({
      ...base.jogadores[id],x:valor(x),y:valor(y),inclinacao:valor(inc),hp,vidas,pontos,pulsos,protecao,vivo:!!vivo,nave:ID_NAVES_RUN[nave] ?? "falcao",combo:combo ?? 0,comboAte:comboAte ?? 0,
    })),
    inimigos:n.map(([id,x,y,hp,maxHp,tipo]):InimigoRun=>({id,x:valor(x),y:valor(y),hp,maxHp,tipo:TIPOS[tipo],centro:0,idade:0,recarga:0})),
    balas:b.map(([x,y,vx,vy,hostil])=>({x:valor(x),y:valor(y),vx:valor(vx),vy:valor(vy),hostil:!!hostil,dono:0,dano:0})),
    bonus:i.map(([x,y,tipo])=>({x:valor(x),y:valor(y),tipo:tipo?"pulso":"nivel"})),
    pulsos:o.map(([x,y,idade,dono])=>({x:valor(x),y:valor(y),idade,dono})),
  };
}
