import { avancarFase, golpe, ikDoisOssos, peNaFase, MARCHAS, type Marcha, type P2 } from "../../../../utils/games/mundo/animacao.ts";
import type { PoseAvatar } from "../../../avatar/animacaoAvatar.ts";
export interface PernaNord{quadril:P2;joelho:P2;tornozelo:P2}
const escala=(m:Marcha)=>m==="correr"?.78:.92;
export function escalaMarchaNord(m:Marcha,pernas:readonly PernaNord[]){return Math.max(.1,Math.min(escala(m),...pernas.map(p=>.55*(dist(p.quadril,p.joelho)+dist(p.joelho,p.tornozelo))/(MARCHAS[m].passo/2))));}
const ang=(a:P2,b:P2)=>Math.atan2(b.y-a.y,b.x-a.x);
const dif=(a:number,b:number)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const dist=(a:P2,b:P2)=>Math.hypot(a.x-b.x,a.y-b.y);
/** Plano sagital do avatar NordTool: x da IK e o z do modelo, y vertical. */
export function pernaNord(rest:PernaNord,marcha:Marcha,fase:number,lado:0|1,fator=escala(marcha)){
 const a=dist(rest.quadril,rest.joelho),b=dist(rest.joelho,rest.tornozelo);if(!Number.isFinite(a+b)||a<.02||b<.02)throw RangeError("Rig de perna invalido");
 const p=peNaFase(marcha,Number.isFinite(fase)?fase:0,lado),maxX=Math.abs(rest.tornozelo.x-rest.quadril.x)+MARCHAS[marcha].passo*fator/2,maxY=Math.sqrt(Math.max(.0001,(a+b-.01)**2-maxX**2));const q={x:rest.quadril.x,y:Math.min(rest.quadril.y-(marcha==="correr"?.09:.035),rest.tornozelo.y+maxY-.005)},alvo={x:rest.tornozelo.x+p.x*fator,y:rest.tornozelo.y+p.y};
 const ik=ikDoisOssos(q,alvo,a,b,1),c=-dif(ang(q,ik.meio),ang(rest.quadril,rest.joelho)),k=-dif(ang(ik.meio,ik.ponta),ang(rest.joelho,rest.tornozelo))-c;
 return {quadril:c,joelho:k,pe:-c-k+(p.apoiado?0:-.16*Math.sin(Math.PI*Math.min(1,p.y/.28))),apoiado:p.apoiado,altura:p.y,alvo:ik.ponta,virtual:q};
}
/** Avanca por distancia efetiva, preservando velocidade horizontal do pe de apoio. */
export function fasePersonagemNord(marcha:Marcha,fase:number,distancia:number,fator=escala(marcha)){return avancarFase(marcha,Number.isFinite(fase)?fase:0,distancia/fator);}
export function poseMarchaNord(marcha:Marcha,fase:number,pernas:readonly [PernaNord,PernaNord]):PoseAvatar{
 fase=Number.isFinite(fase)?fase:0;const fator=escalaMarchaNord(marcha,pernas),e=pernaNord(pernas[0],marcha,fase,0,fator),d=pernaNord(pernas[1],marcha,fase,1,fator),s=Math.sin(fase*Math.PI*2),corre=marcha==="correr",amplitude=corre?.58:.32;
 return {ossos:{"upperleg01.L":[e.quadril,0,0],"lowerleg01.L":[e.joelho,0,0],"foot.L":[e.pe,0,0],"upperleg01.R":[d.quadril,0,0],"lowerleg01.R":[d.joelho,0,0],"foot.R":[d.pe,0,0],spine04:[corre?.16:.035,0,.025*s],spine01:[0,.06*s,0],neck01:[corre?-.12:-.03,0,0],"upperarm01.L":[amplitude*s,0,0],"upperarm01.R":[-amplitude*s,0,0],"lowerarm01.L":[-(corre?.75:.23)-.2*Math.max(0,-s),0,0],"lowerarm01.R":[-(corre?.75:.23)-.2*Math.max(0,s),0,0]},altura:e.apoiado||d.apoiado?0:Math.min(e.altura,d.altura)};
}
/** Golpe de treino original, sincronizado com a fase REAL de antecipacao/impacto/recuperacao. */
export function poseGolpeNord(t:number):PoseAvatar{const g=golpe(Number.isFinite(t)?t:0),v=g.avanco;return {ossos:{spine04:[.08+.12*v,.18*v,0],spine01:[0,.22*v,0],"upperarm01.R":[.40-1.65*v,0,-.18*v],"lowerarm01.R":[-.90+.72*v,0,0],"wrist.R":[-.08*v,0,0],"upperarm01.L":[-.25+.3*v,0,0],"lowerarm01.L":[-.6,0,0],"upperleg01.L":[-.15,0,0],"lowerleg01.L":[.2,0,0],"foot.L":[-.05,0,0],"upperleg01.R":[.1,0,0],"lowerleg01.R":[.1,0,0],"foot.R":[-.2,0,0]}};}