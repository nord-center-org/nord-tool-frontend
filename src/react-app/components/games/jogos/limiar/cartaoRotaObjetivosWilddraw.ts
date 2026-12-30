import { objetivoLimiar } from "@/react-app/utils/games/objetivosLimiar";
import type { IdRotaObjetivoWilddraw } from "@/react-app/utils/games/rotaObjetivosWilddraw";
const ARTE:Record<IdRotaObjetivoWilddraw,{cor:string;traços:string[]}> = {
 ecos:{cor:"#dba9f0",traços:["M50 8 73 30 50 50 27 30Z","M25 48 45 66 25 86 6 66Z","M75 48 94 66 75 86 55 66Z","M50 57V92M42 84 50 92 58 84"]},
 limpar:{cor:"#f2bd83",traços:["M18 8 70 60 62 68 10 16Z","M82 8 30 60 38 68 90 16Z","M59 53 82 76M41 53 18 76","M64 73 74 63 87 76 77 86ZM36 73 26 63 13 76 23 86Z"]},
 resistir:{cor:"#8fdfca",traços:["M50 9 86 24 82 58Q76 80 50 94 24 80 18 58L14 24Z","M50 20 72 30 70 54Q65 70 50 81 35 70 30 54L28 30Z","M50 34V54L63 62","M44 37 50 31 56 37"]},
 guardiao:{cor:"#ffda8a",traços:["M17 65 12 26 33 46 50 12 67 46 88 26 83 65Z","M17 65 83 65 79 82 21 82Z","M50 34 57 48 50 61 43 48Z"]},
};
const SVG="http://www.w3.org/2000/svg";
/** Ícones vetoriais originais para as rotas, sem simular cartas de poderes. */
export function criarCartaoRotaObjetivosWilddraw(id:IdRotaObjetivoWilddraw,ativo:boolean,bloqueado:boolean,escolher:()=>void){
 const meta=objetivoLimiar(1,id),arte=ARTE[id],b=document.createElement("button");b.type="button";
 b.className="wilddraw-evolucao-carta";b.dataset.rota=id;b.style.setProperty("--raridade-carta",arte.cor);
 b.setAttribute("aria-label",meta.titulo+" · "+meta.tarefa);b.setAttribute("aria-pressed",String(ativo));b.disabled=bloqueado;
 const identidade=document.createElement("span");identidade.className="wilddraw-evolucao-identidade";
 const svg=document.createElementNS(SVG,"svg");svg.classList.add("wilddraw-poder-arte");svg.setAttribute("viewBox","0 0 100 100");svg.setAttribute("aria-hidden","true");
 const moldura=document.createElementNS(SVG,"rect");moldura.setAttribute("x","3");moldura.setAttribute("y","3");moldura.setAttribute("width","94");moldura.setAttribute("height","94");moldura.setAttribute("rx","15");moldura.setAttribute("fill","#211b18");moldura.setAttribute("stroke",arte.cor);moldura.setAttribute("stroke-opacity",".65");svg.append(moldura);
 for(const d of arte.traços){const p=document.createElementNS(SVG,"path");p.setAttribute("d",d);p.setAttribute("fill","none");p.setAttribute("stroke",arte.cor);p.setAttribute("stroke-width","3.5");p.setAttribute("stroke-linejoin","round");p.setAttribute("stroke-linecap","round");svg.append(p);}
 const nome=document.createElement("strong");nome.className="wilddraw-evolucao-nome";nome.textContent=meta.titulo;
 const subtitulo=document.createElement("small");subtitulo.className="wilddraw-evolucao-raridade";subtitulo.textContent="Próxima missão";
 identidade.append(svg,nome,subtitulo);
 const texto=document.createElement("span");texto.className="wilddraw-evolucao-regra";texto.textContent=meta.tarefa;
 const acao=document.createElement("span");acao.className="wilddraw-evolucao-escolher";acao.textContent=bloqueado?"Aguardando escolha":"Escolher caminho";
 b.append(identidade,texto,acao);b.addEventListener("click",escolher);return b;
}
