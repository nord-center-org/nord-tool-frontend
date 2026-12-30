export type PontoBioma = { x:number; z:number };
export type MarcoBioma = PontoBioma & { variante:number; porte:number; giro:number };
export const TRACADOS_WILDDRAW = ["Ilhas ligadas","Terraços","Três núcleos","Pátio aberto"] as const;

export type PlanoBioma = {
  semente:number; tipoTrajeto:number; largura:number; profundidade:number; ondulacao:number; desvio:number; relevo:number;
  rota:PontoBioma[]; marcos:MarcoBioma[]; acentos:MarcoBioma[];
};

// Sorteio reproduzível, exclusivamente para composição artística.
export function acasoWilddraw(semente:number) {
  let estado=semente>>>0;
  return () => {
    estado=(estado+0x6D2B79F5)>>>0;
    let t=Math.imul(estado^(estado>>>15),1|estado);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
export function montarPlanoBioma(semente:number):PlanoBioma {
  const a=acasoWilddraw(semente);
  const largura=3.58+a()*.68, profundidade=2.44+a()*.44;
  const espelho=a()<.5?-1:1;
  const onda=.47+a()*.55, desvio=a()*Math.PI*2;
  const tipoTrajeto=(semente>>>0)%TRACADOS_WILDDRAW.length;
  const rota:PontoBioma[]=Array.from({length:7},(_,i)=>{
    const t=i/6;
    const curvas=[
      (t-.5)*3.00,
      Math.sin(t*Math.PI)*1.56-.40,
      Math.sin(t*Math.PI*2)*1.12,
      t<.44 ? -1.18+t*.52 : t>.58 ? .90+(t-.58)*.57 : -1.18+(t-.44)*14.7,
    ];
    return {
      z:profundidade*(.72-i*.223),
      x:espelho*(curvas[tipoTrajeto]+Math.cos(t*Math.PI+desvio*.31)*onda*.28+(a()-.5)*.24),
    };
  });
  const principal=1.02+a()*.72;
  const marcos:MarcoBioma[]=[
    {x:espelho*principal,z:-.63-a()*.58,variante:Math.floor(a()*3),porte:.90+a()*.28,giro:(a()-.5)*.68},
    {x:-espelho*(1.38+a()*.66),z:.07+a()*.39,variante:Math.floor(a()*3),porte:.55+a()*.32,giro:(a()-.5)*1.15},
  ];
  if(marcos[1].variante===marcos[0].variante)marcos[1].variante=(marcos[1].variante+1)%3;
  if(a()>.30)marcos.push({x:-espelho*(.21+a()*.82),z:-1.57,variante:Math.floor(a()*3),porte:.37+a()*.23,giro:(a()-.5)*1.38});
  function distancia(em:PontoBioma,de:PontoBioma,ate:PontoBioma){
    const dx=ate.x-de.x,dz=ate.z-de.z;
    const t=Math.min(1,Math.max(0,((em.x-de.x)*dx+(em.z-de.z)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(em.x-de.x-t*dx,em.z-de.z-t*dz);
  }
  const acentos:MarcoBioma[]=[];
  for(let i=0;i<72;i++){
    const theta=a()*Math.PI*2;
    const amp=.18+a()*.72;
    const p={x:Math.cos(theta)*largura*amp,z:Math.sin(theta)*profundidade*amp};
    if(marcos.some(m=>Math.hypot(p.x-m.x,p.z-m.z)<m.porte*.92))continue;
    if(rota.slice(1).some((v,j)=>distancia(p,rota[j],v)<.35))continue;
    acentos.push({...p,variante:Math.floor(a()*3),porte:.07+a()*.28,giro:a()*Math.PI*2});
  }
  return {semente:semente>>>0,tipoTrajeto,largura,profundidade,ondulacao:.067+a()*.09,desvio,relevo:.17+a()*.36,rota,marcos,acentos};
}
