/** Medidas da apresentação do jogo de reflexo. Não participam das regras. */
export function layoutHudDuelo(largura:number,altura:number) {
  const w=Math.max(1,largura),h=Math.max(1,altura),retrato=w<h;
  const max=Math.max(1,w-12), ventoMax=Math.max(1,w*(retrato?.82:.40));
  return {
    retrato,
    aviso:{x:w/2,y:h*.34,max:Math.max(1,w*.9),fonte:Math.max(10,Math.min(h*.06,w*.085)),fonteGrande:Math.max(12,Math.min(h*.16,w*.18))},
    vento:{x:Math.max(ventoMax/2,Math.min(w-ventoMax/2,retrato?w/2:w*.78)),y:h*(retrato?.48:.64),max:ventoMax,fonte:Math.max(10,Math.min(h*.03,w*.045))},
    treino:{largura:Math.min(230,max),fonte:Math.max(10,Math.min(15,w*.047))},
    avatarAtivo:Math.max(1,Math.min(h*.30,w*.40)),
  };
}
export function centroTextoDuelo(x:number,largura:number,max:number):number{
  const margem=Math.min(2,Math.max(0,largura/2));
  const metade=Math.min(Math.max(0,max)/2,Math.max(0,largura/2-margem));
  return Math.max(metade+margem,Math.min(largura-metade-margem,x));
}
