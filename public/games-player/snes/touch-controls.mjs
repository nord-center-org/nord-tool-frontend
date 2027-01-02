import { instalarJoystickFlutuante, configurarJoystick } from "../joystick-flutuante.mjs";
// Posições dos bits dos joypads SNES; iguais às do adaptador do núcleo.
const CIMA = 4, BAIXO = 5, ESQUERDA = 6, DIREITA = 7;
const zonaMorta = 0.17;

export function direcoesDoToque(x, y, zona=zonaMorta) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x, y) <= zona) return [];
  // Oito setores de 45°: o dedo troca de direção sem precisar levantar.
  const setor = ((Math.round(Math.atan2(y, x) / (Math.PI / 4)) % 8) + 8) % 8;
  return [[DIREITA], [BAIXO, DIREITA], [BAIXO], [BAIXO, ESQUERDA],
    [ESQUERDA], [CIMA, ESQUERDA], [CIMA], [CIMA, DIREITA]][setor];
}

export function criarEntradaToque(emitir) {
  const fontes = new Map();
  const totais = new Uint8Array(12);
  return {
    atualizar(id, posicoes) {
      const antes = fontes.get(id) ?? [];
      const agora = [...new Set(posicoes)];
      if (agora.length) fontes.set(id, agora);
      else fontes.delete(id);
      for (const pos of antes) if (!agora.includes(pos) && --totais[pos] === 0) emitir(pos, false);
      for (const pos of agora) if (!antes.includes(pos) && totais[pos]++ === 0) emitir(pos, true);
    },
    soltar() {
      fontes.clear();
      for (let pos = 0; pos < totais.length; pos++) {
        if (!totais[pos]) continue;
        totais[pos] = 0;
        emitir(pos, false);
      }
    },
  };
}

export function instalarControleVirtual({ caixa, ativo, emitir, painel }) {
  const elementos = new Map();
  const dedos = new Map();
  const teclado = new Set();
  const entrada = criarEntradaToque((pos, pressionado) => {
    elementos.get(pos)?.toggleAttribute("data-held", pressionado);
    emitir(pos, pressionado);
  });
  const criar = (tag, classe, pai) => {
    const no = document.createElement(tag);
    no.className = classe;
    pai.append(no);
    return no;
  };
  const grupo = (classe, nome) => {
    const no = criar("div", classe, caixa);
    no.setAttribute("role", "group");
    no.setAttribute("aria-label", nome);
    return no;
  };
  const ombros = grupo("controle-ombros", "Botões de ombro");
  const pad = grupo("controle-direcional", "Direcional com diagonais");
  const menu = grupo("controle-menu", "Botões de menu");
  const face = grupo("controle-face", "Botões de ação");
  const iniciar = (e, alvo, ler) => {
    if (!ativo() || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    alvo.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, { alvo, ler });
    entrada.atualizar(e.pointerId, ler(e));
  };
  const soltarDedo = e => {
    if (dedos.get(e.pointerId)?.alvo !== e.currentTarget) return;
    dedos.delete(e.pointerId);
    entrada.atualizar(e.pointerId, []);
  };
  const capturar = (alvo, ler, permitido=()=>true) => {
    alvo.addEventListener("pointerdown", e => {if(permitido())iniciar(e, alvo, ler);});
    alvo.addEventListener("pointermove", e => {
      const dedo = dedos.get(e.pointerId);
      if (dedo?.alvo !== alvo) return;
      if (!ativo()) { soltarDedo(e); return; }
      entrada.atualizar(e.pointerId, dedo.ler(e));
    });
    for (const nome of ["pointerup", "pointercancel", "lostpointercapture"]) {
      alvo.addEventListener(nome, soltarDedo);
    }
  };
  const botao = (pai, pos, texto, classe, nome = texto) => {
    const b = criar("button", classe, pai);
    b.type = "button";
    b.textContent = texto;
    b.setAttribute("aria-label", nome);
    elementos.set(pos, b);
    if (pai !== pad) capturar(b, () => [pos]);
    const id = "tecla-" + pos;
    b.addEventListener("keydown", e => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      e.preventDefault();
      if (!ativo() || teclado.has(id)) return;
      teclado.add(id);
      entrada.atualizar(id, [pos]);
    });
    const liberarTecla = () => {
      teclado.delete(id);
      entrada.atualizar(id, []);
    };
    b.addEventListener("keyup", e => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      e.preventDefault();
      liberarTecla();
    });
    b.addEventListener("blur", liberarTecla);
  };
  botao(ombros, 10, "L", "ombro-l");
  botao(ombros, 11, "R", "ombro-r");
  botao(pad, CIMA, "\u25b2", "direcional-cima", "Cima");
  botao(pad, BAIXO, "\u25bc", "direcional-baixo", "Baixo");
  botao(pad, ESQUERDA, "\u25c0", "direcional-esquerda", "Esquerda");
  botao(pad, DIREITA, "\u25b6", "direcional-direita", "Direita");
  criar("span", "direcional-centro", pad).setAttribute("aria-hidden", "true");
  let joystick;
  const config=configurarJoystick({painel,area:caixa,chave:"@NordGames:snes:joystick-flutuante-v1",aoMudar:()=>{joystick?.soltar();for(const [id,{alvo}] of dedos){if(alvo.hasPointerCapture(id))alvo.releasePointerCapture(id);}dedos.clear();teclado.clear();entrada.soltar();}});
  joystick=instalarJoystickFlutuante({area:pad,ativo:()=>ativo()&&config().dinamico,config,emitir:(id,x,y)=>entrada.atualizar("joy-"+id,direcoesDoToque(x,y,0))});
  capturar(pad, e => {
    const caixa = pad.getBoundingClientRect();
    if (!caixa.width || !caixa.height) return [];
    return direcoesDoToque((e.clientX - caixa.left) / caixa.width * 2 - 1,
      (e.clientY - caixa.top) / caixa.height * 2 - 1);
  },()=>!config().dinamico);
  botao(menu, 2, "Select", "controle-select");
  botao(menu, 3, "Start", "controle-start");
  botao(face, 9, "X", "face-x");
  botao(face, 1, "Y", "face-y");
  botao(face, 8, "A", "face-a");
  botao(face, 0, "B", "face-b");

  return {
    soltar() {
      joystick.soltar();
      for (const [id, { alvo }] of dedos) {
        if (alvo.hasPointerCapture(id)) alvo.releasePointerCapture(id);
      }
      dedos.clear();
      teclado.clear();
      entrada.soltar();
    },
  };
}
