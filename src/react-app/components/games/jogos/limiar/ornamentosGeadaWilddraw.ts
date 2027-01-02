import type { ReceitaEnfeite } from "./acabamentosCampoWilddraw.ts";

// A largura segue o eixo X; a inclinação de cada água do telhado é em Z.
export function estufaDeGeada(variante:number, acaso:(i:number)=>number, desnível:number):ReceitaEnfeite[]{
  const lista:ReceitaEnfeite[]=[];
  const ferro="#4e5957",patina="#71887f",gelo="#d9e9ed",pedras=["#6a737b","#87949b","#9a9fa1"];
  const box=(x:number,y:number,z:number,w:number,d:number,h:number,c:string,inclinacao=0,giro=0)=>
    lista.push(["bloco",x,y,z,w,d,h,c,giro,inclinacao]);
  if(variante===2){
    for(let i=0;i<9;i++){
      const x=(i-4)*.23,y=Math.sin(i*3)*.26;
      lista.push(["copa",x,y,-.07,.54,.49,.19,pedras[i%3]]);
      lista.push(["cristal",x+.06,y,-.028,.17,.18,.18+acaso(100+i)*.24,i%2?"#90b7c8":gelo,0,(i-4)*.15]);
    }
    return lista;
  }
  const meiaLargura=variante===0?1.48:1.12;
  const comprimento=variante===0?1.5:1.26;
  const beiral=.99+desnível;
  const angulo=.48, elevada=Math.tan(angulo)*meiaLargura;
  const vigas=5,dY=comprimento/(vigas-1);
  box(0,0,-.09,meiaLargura*2+.25,comprimento+.22,desnível+.24,"#6b777d");
  for(const lado of [-1,1]) {
    for(let i=0;i<7;i++) {
      const x=(i-3)*meiaLargura*.30;
      box(x,lado*(comprimento*.5+.015),desnível+.037,meiaLargura*.29,.16,.14,pedras[(i+lado+3)%3],0,(acaso(151+i)-.5)*.09);
    }
    box(lado*meiaLargura,0,desnível+.095,.18,comprimento+.09,.12,ferro);
    box(lado*meiaLargura,0,beiral-.1,.075,comprimento+.1,.10,patina);
    for(let i=0;i<vigas;i++){
      const y=i*dY-comprimento/2;
      box(lado*meiaLargura,y,desnível+.16,.065,.07,beiral-desnível-.12,ferro);
      box(lado*meiaLargura*.5,y,beiral-.058,meiaLargura/Math.cos(angulo)+.026,.057,.062,patina,-lado*angulo);
      if(i===vigas-1||variante===1&&lado===-1&&i>=1)continue;
      const vidro=["#9ebdca","#748f9c","#b3ced7","#8aabae"][(i+lado+2)%4];
      if(acaso(70+i+lado*11)>.25){
        box(lado*meiaLargura*.5,y+dY*.5,beiral-.029,meiaLargura/Math.cos(angulo)-.055,dY-.061,.027,vidro,-lado*angulo);
        if(acaso(85+i+lado*11)>.45)
          box(lado*meiaLargura*.65,y+dY*.52,beiral+.01,meiaLargura*.69,dY*.64,.041,gelo,-lado*angulo);
      }else{
        // Trapézio quebrado: a outra metade da água fica vazia.
        box(lado*meiaLargura*.82,y+dY*.30,beiral-.029,meiaLargura*.38,dY*.53,.025,vidro,-lado*angulo);
      }
      if(acaso(99+i+lado*11)>.28)
        box(lado*(meiaLargura-.025),y+dY*.5,desnível+.263,.034,dY-.074,beiral-desnível-.31,vidro);
    }
    // Canteiros drenados sob a armação, com folhagem gelada e pedra no rodapé.
    for(let i=0;i<4;i++){
      const y=(i-1.5)*comprimento*.21,x=lado*meiaLargura*.58;
      box(x,y,desnível+.125,.54,.27,.11,pedras[i%3]);
      lista.push(["copa",x,y,desnível+.207,.43,.26,.17+acaso(310+i)*.10,i%2?"#809e99":"#a9cbd0"]);
    }
  }
  box(0,0,beiral+elevada-.065,.095,comprimento+.18,.084,ferro);
  for(const lado of [-1,1]){
    const y=lado*(comprimento*.5+.003);
    for(const x of [-.46,.46])box(x,y,desnível+.14,.072,.069,beiral+elevada-desnível-.37,ferro);
    box(0,y,beiral-.123,meiaLargura*2,.06,.067,patina);
  }
  return lista;
}
