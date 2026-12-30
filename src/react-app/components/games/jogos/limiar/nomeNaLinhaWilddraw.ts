/** Ajusta à largura real do cartão e preserva todos os caracteres em uma linha. */
export function ajustarNomeNaLinhaWilddraw(nome:HTMLElement){
  nome.style.fontSize="";
  const largura=nome.clientWidth;
  if(largura<=0)return;
  const fonte=Number.parseFloat(getComputedStyle(nome).fontSize);
  let tamanho=fonte;
  for(let i=0;i<5&&nome.scrollWidth>largura;i++){
    tamanho=Math.floor(tamanho*(largura-1)/nome.scrollWidth*10)/10;
    nome.style.fontSize=Math.max(1,tamanho)+"px";
  }
}
