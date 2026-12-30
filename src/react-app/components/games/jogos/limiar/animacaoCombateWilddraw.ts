
/** Presentation clock & tracks; no RNG, collision, score or network state is changed. */
type XY={x:number;y:number};
type Tiro=XY&{id:number;vx:number;vy:number;inimigo:boolean;sx:number;sy:number;visual?:number;projetilMob?:number;familiarPermanente?:string;elementos?:readonly string[];r?:number};
type Arqueiro=XY&{id:number;miraX?:number;miraY?:number;sinal?:number;cdPulso?:number;movX?:number;movY?:number;estáAndando?:boolean;visualAlcance?:number;a?:{alcance?:number}};
type Base={passo:number;andar:number;pulsos:readonly Tiro[];jogadores:readonly Arqueiro[];monstros?:readonly (XY&{vida:number})[]};
const clamp=(a:number,n=0,m=1)=>Math.max(n,Math.min(m,a));
const suave=(n:number)=>{const v=clamp(n);return v*v*(3-2*v);};
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;
export function direcaoVisualWilddraw(x:number,y:number,tx:number,ty:number,f:number):XY{
  // Follow the shortest angle, including around ±PI, instead of passing through zero.
  const a=Math.atan2(y,x),b=Math.atan2(ty,tx),d=Math.atan2(Math.sin(b-a),Math.cos(b-a)),k=a+d*clamp(f);
  return {x:Math.cos(k),y:Math.sin(k)};
}
/** Segue o alvo válido da mesma seleção de alvo do motor; sem alvo vira para o passo atual. */
export function alvoMiraVisualWilddraw(j:Arqueiro,monstros:Base["monstros"],passo:number,ultima?:XY):XY{
  const mira={x:j.miraX??1,y:j.miraY??0};
  const alcance=j.visualAlcance??(9.5+(j.a?.alcance??0));
  let menor=alcance,alvo:XY|undefined;
  if(monstros)for(const m of monstros){
    if(m.vida<=0)continue;const d=Math.hypot(m.x-j.x,m.y-j.y);
    if(d>0&&d<=menor){if(d<menor||!alvo){menor=d;alvo=m;}}
  }
  // Segue o disparo ainda em liberação; não gira arco para trás quando a flecha sai.
  if(alvo){if(j.sinal&&passo-j.sinal>=0&&passo-j.sinal<=3)return mira;
    return {x:(alvo.x-j.x)/menor,y:(alvo.y-j.y)/menor};}
  if(j.estáAndando){const x=j.movX??0,y=j.movY??0,l=Math.hypot(x,y);if(l>.001)return {x:x/l,y:y/l};}
  return ultima??mira;
}
/** Continuous archery act: release, damped follow-through, return grip and draw. */
/** Ciclo visual do arco em ticks autoritativos desde o último disparo:
 * soltura curta, recuo amortecido, recuperação, novo encaixe e puxada antecipada.
 * Não produz disparo, não muda cadência e preserva o instante do sinal. */
export function poseArcoWilddraw(idade:number,intervalo=32){
 const i=clamp(intervalo,3,160),t=clamp(idade,0,i);
 const liberar=Math.min(2.4,i*.21),tRec=Math.min(10,i*.42),tPre=Math.min(16,Math.max(.8,i-tRec)),inicioPre=i-tPre;
 const soltura=1-suave(t/liberar);
 const recuperacao=suave((t-liberar)/Math.max(.2,tRec-liberar));
 const preparo=suave((t-inicioPre)/Math.max(.2,tPre*.46));
 const puxada=suave((t-inicioPre-tPre*.18)/Math.max(.2,tPre*.82));
 const repouso=suave((idade-i-4)/10),foco=(preparo*.28+puxada*.72)*(1-repouso);
 const tensao=.22+.78*puxada*(1-repouso);
 const vibra=t<tRec?Math.sin(t*2.5)*Math.exp(-t/2.1)*.026:0;
 const recuo=.043*Math.exp(-t/3.1)*Math.cos(t*1.65)*(1-suave(t/Math.max(.25,tRec)));
 const corda=.035+.22*tensao+vibra;
 // Quando a flecha não está na corda, a mão acompanha a soltura antes de voltar ao nock.
 const nock=suave((t-liberar)/Math.max(.2,tRec-liberar));
 const maoSolta=lerp(-.275,-.090,recuperacao),mao=lerp(maoSolta,-.05-corda,nock);
 const impulso=soltura*(.65+.35*Math.exp(-t/1.8));
 return {tensao,corda,mao,recuo,flash:soltura,nock,torso:-.065*impulso+.052*foco,
  preparo,puxada,soltura,recuperacao,impulso};
}
/** Adaptive GPU workload: the densest fights retain a head and trail, no new gameplay cap. */
export function nivelRastroWilddraw(total:number){
  return total>150?1:total>64?2:3;
}
/** Trail length grows from its spawn/turn, then remains independent of frame rate. */
export function perfilRastroWilddraw(velocidade:number,tempoVoo:number,inimigo:boolean,especial:boolean){
  const dist=Math.min(inimigo?.65:especial?.9:1.25,Math.max(0,velocidade)*Math.max(0,tempoVoo));
  return {dist,largura:inimigo?.075:especial?.06:.058,altura:inimigo?.66:.67};
}
export function poseImpactoCombateWilddraw(tempo:number,raio:number){
  const t=clamp(tempo/.36),r=Math.max(.18,raio),expande=1-(1-t)**3,desaparece=(1-t)**2;
  return {raio:r*(.22+expande*1.1),raio2:r*(.12+expande*.68),op:desaparece,flash:(1-clamp(tempo/.105))**3,particulas:Math.max(0,1-t*.97)};
}
type Trilha={de:XY;para:XY;ux:number;uy:number;vx:number;vy:number;inicio:number;idade:number;dist:number;assinatura:string;idVisual:number};
type Aim={de:XY;para:XY;inicio:number;sinal?:number;intervalo:number};
export function criarInterpoladorCombateWilddraw(){
  const tiros=new Map<number,Trilha>(),miras=new Map<number,Aim>();
  let anterior=-1,capitulo=-1,epoca=0,intervalo=1/60,p=1,lastTime=0,ultimoPassoVisual=0,sequenciaVisual=0;
  const ponto=(k:Trilha,f:number)=>({x:lerp(k.de.x,k.para.x,f),y:lerp(k.de.y,k.para.y,f)});
  function limpar(){tiros.clear();miras.clear();anterior=-1;capitulo=-1;p=1;ultimoPassoVisual=0;sequenciaVisual=0;}
  return {
    atualizar(e:Base,t:number,alfa:number,remota:boolean){
      const reset=e.andar!==capitulo||e.passo<anterior||t<lastTime||(anterior>=0&&e.passo-anterior>18);
      if(reset)limpar();
      const novo=anterior!==e.passo;
      if(novo){
        const salto=anterior<0?1:Math.max(1,e.passo-anterior),ant=anterior;
        // The guest's compact packet indexes projectiles, it does not carry stable IDs.
        // Matching by predicted position + heading + visual type avoids wiring a new shot
        // to the trail of an arrow that vanished. Spatial buckets bound the work.
        const antigos=new Map(tiros),usados=new Set<Trilha>();
        const celula=(x:number,y:number)=>Math.floor(x/1.5)+":"+Math.floor(y/1.5);
        const grade=new Map<string,Trilha[]>();
        if(remota)for(const k of antigos.values()){
          const chave=celula(k.para.x+k.vx*salto,k.para.y+k.vy*salto);
          const lista=grade.get(chave)??[];lista.push(k);grade.set(chave,lista);
        }
        const progressoAnterior=remota?clamp((t-epoca)/intervalo):p;
        intervalo=clamp(salto/60,1/60,.1);epoca=t;tiros.clear();
        for(const a of e.pulsos){
          const vel=Math.hypot(a.vx,a.vy),ux=vel>.0001?a.vx/vel:1,uy=vel>.0001?a.vy/vel:0;
          const alvo={x:a.x,y:a.y},assinatura=[a.inimigo,a.r??0,a.inimigo?(a.projetilMob??0):(a.visual??0),a.elementos?.[0]??"",a.familiarPermanente??""].join("|");
          let k=remota?undefined:antigos.get(a.id);
          if(remota){
            const cx=Math.floor(a.x/1.5),cy=Math.floor(a.y/1.5);
            // A conservative tolerance also rejects near-misses at collision/ricochet.
            const tolerancia=Math.min(.72,.16+vel*salto*.16);
            let menor=tolerancia;
            for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)for(const candidato of grade.get((cx+dx)+":"+(cy+dy))??[]){
              if(usados.has(candidato)||candidato.assinatura!==assinatura||candidato.ux*ux+candidato.uy*uy<.96)continue;
              const erro=Math.hypot(a.x-candidato.para.x-candidato.vx*salto,a.y-candidato.para.y-candidato.vy*salto);
              if(erro<menor){menor=erro;k=candidato;}
            }
            if(k)usados.add(k);
          }
          const virou=!!k&&k.ux*ux+k.uy*uy<.46;
          const afastou=!!k&&Math.hypot(k.para.x-a.x,k.para.y-a.y)>Math.max(.95,vel*salto*2.1);
          let de=alvo,idade=0,dist=0;
          if(k&&!virou&&!afastou){
            de=remota?ponto(k,progressoAnterior):salto===1?k.para:alvo;
            idade=k.idade+salto;dist=k.dist+Math.hypot(k.para.x-a.x,k.para.y-a.y);
          }else if(!k&&!remota&&ant>=0&&Number.isFinite(a.sx+a.sy)){
            const percorrido=Math.hypot(a.x-a.sx,a.y-a.sy);
            if(percorrido<=vel*salto+.04){de={x:a.sx,y:a.sy};dist=percorrido;idade=vel>0?percorrido/vel:0;}
          }
          tiros.set(a.id,{de,para:alvo,vx:a.vx,vy:a.vy,ux,uy,inicio:t,idade,dist,assinatura,idVisual:remota?k?.idVisual??++sequenciaVisual:a.id});
        }
        for(const a of e.jogadores){
          const k=miras.get(a.id),v=alvoMiraVisualWilddraw(a,e.monstros,e.passo,k?.para);
          if(!k){miras.set(a.id,{de:v,para:v,inicio:t,sinal:a.sinal,intervalo:32});continue;}
          const mudou=k.para.x!==v.x||k.para.y!==v.y;
          if(mudou){
            const de=direcaoVisualWilddraw(k.de.x,k.de.y,k.para.x,k.para.y,suave((t-k.inicio)/.09));
            k.de=de;k.para=v;k.inicio=t;
          }
          if(a.sinal&&a.sinal!==k.sinal){
            if(k.sinal&&a.sinal>k.sinal)k.intervalo=clamp(a.sinal-k.sinal,3,160);
            k.sinal=a.sinal;
          }
        }
        anterior=e.passo;capitulo=e.andar;
      }
      lastTime=t;p=remota?clamp((t-epoca)/intervalo):clamp(alfa);
      // Powers consume fractional visual ticks; rules and replay keep the exact integer e.passo.
      // Pause/wait for upgrade cannot invent new visual ticks beyond the last authoritative state.
      const visual=e.passo-(remota?intervalo*60:1)*(1-p);
      ultimoPassoVisual=Math.max(ultimoPassoVisual,Math.max(0,visual));
      return {passoVisual:ultimoPassoVisual,novo};
    },
    projetil(id:number):XY&{dist:number;idade:number;ux:number;uy:number;idVisual:number}|undefined{
      const k=tiros.get(id);if(!k)return undefined;
      return {...ponto(k,p),dist:Math.max(0,k.dist-Math.hypot(k.para.x-k.de.x,k.para.y-k.de.y)*(1-p)),idade:k.idade,ux:k.ux,uy:k.uy,idVisual:k.idVisual};
    },
    mira(a:Arqueiro,t:number,passoVisual:number){
      const k=miras.get(a.id),v=k?direcaoVisualWilddraw(k.de.x,k.de.y,k.para.x,k.para.y,suave((t-k.inicio)/.09)):{x:a.miraX??1,y:a.miraY??0};
      const i=(a.cdPulso??0)>(a.sinal??0)?clamp(a.cdPulso!-(a.sinal??0),3,160):k?.intervalo??32;
      const idade=a.sinal?Math.max(0,passoVisual-a.sinal):i*.6;
      return {...v,arco:poseArcoWilddraw(idade,i)};
    },limpar
  };
}
