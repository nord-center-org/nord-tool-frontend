import * as THREE from "three";
import type { Entrada } from "@/react-app/utils/games/bombas";
import type { VagaJogo } from "./MolduraPartida";
import { CORES_JOGADORES } from "../central/sprites";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { som } from "../audio/sintetizador";
import { retangulosTelaDividida, validarCatalogosTelaDividida, type Ret } from "./retangulosTelaDividida";

/**
 * Tela dividida para jogos 3D de corrida (sofá na TV): uma câmera por pessoa (até 4), com o mapa no quarto quadro
 * quando são três, garagem antes da largada (← → troca o veículo, A confirma, B volta; bots escolhem sozinhos) e
 * contagem 3-2-1. No celular (vaga privada) é só a tela do dono. O jogo posiciona as câmeras e desenha a cena.
 * Só o P1 é obrigatório: os outros entram na garagem apertando Start (ou A). Quem não entrou corre como bot e não
 * ganha tela; a divisão se refaz na largada.
 */
/** `base` é a posição suave da câmera (o tremor é somado só na hora de desenhar); `rumo`, o ângulo suavizado. */
export interface Vista { i: number; camera: THREE.PerspectiveCamera; pos: THREE.Vector3; base: THREE.Vector3; olhar: THREE.Vector3; olharSuave: THREE.Vector3; rumo: number; tremor: number; pronta: boolean; ret: Ret }
const escaparHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\x27/g, "&#39;");
export interface ExtraTela { garagem: { ativa: boolean; pronto: boolean[]; espera: number; largada: number; etapa: "cenario" | "veiculo"; cursor: number }; escolhas: string[]; cenario?: string; participa?: boolean[] }

export function criarTelaDividida(o: {
  caixa: HTMLDivElement;
  renderer: THREE.WebGLRenderer;
  vagas: VagaJogo[];
  opcoes: readonly { id: string; nome: string }[];
  titulo: string;
  fov?: number;
  aoEscolher: (vaga: number, id: string) => void;
  /** Opcional: HTML curto com a ficha do veículo (ex.: barras de desempenho), embaixo do nome. */
  ficha?: (id: string) => string;
  /** Opcional: P1 (a primeira pessoa) escolhe o cenário na garagem com ↑ ↓. */
  cenario?: {
    opcoes: readonly { id: string; nome: string; descricao?: string; cor?: string }[]; atual: string; titulo: string; aoEscolher: (id: string) => void;
    /** Miniatura do cenário (data URL), mostrada no cartão do menu. */
    miniatura?: (id: string) => string;
  };
  /** Na largada: quem participa (os outros correm como bot). */
  aoLargar?: (participa: boolean[]) => void;
}) {
  const { caixa, renderer, vagas, opcoes } = o;
  validarCatalogosTelaDividida(opcoes.length, o.cenario?.opcoes.length);
  renderer.domElement.style.cssText = "position:absolute;inset:0;display:block";
  const minhas = vagas.map((v, i) => ({ v, i })).filter(({ v }) => v.privada);
  const pessoas = vagas.map((v, i) => ({ v, i })).filter(({ v }) => !v.bot);
  const alvos = (minhas.length === 1 ? [minhas[0].i] : pessoas.length ? pessoas.map(x => x.i) : vagas.map((_v, i) => i)).slice(0, 4);
  const vistas: Vista[] = alvos.map(i => ({ i, camera: new THREE.PerspectiveCamera(o.fov ?? 62, 1, 0.1, 700), pos: new THREE.Vector3(), base: new THREE.Vector3(), olhar: new THREE.Vector3(), olharSuave: new THREE.Vector3(), rumo: 0, tremor: 0, pronta: false, ret: { x: 0, y: 0, w: 1, h: 1 } }));
  const anfitriao = vagas.findIndex(v => !v.bot);
  /** Quem está na corrida: bots, o P1 e quem entrou na garagem (Start ou A). */
  const participa = vagas.map((v, i) => !!v.bot || i === anfitriao || !!v.privada);
  let temMapa = vistas.length === 3;
  const cameraMapa = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
  const retMapa: Ret = { x: 0, y: 0, w: 1, h: 1 };

  const camada = document.createElement("div");
  camada.style.cssText = "position:absolute;inset:0;pointer-events:none;font-family:system-ui,sans-serif;color:#fff;overflow:hidden";
  caixa.appendChild(camada);
  const linhas = document.createElement("div");
  linhas.style.cssText = "position:absolute;inset:0";
  camada.appendChild(linhas);
  const rotulos = vistas.map(v => {
    const d = document.createElement("div");
    d.style.cssText = "position:absolute;display:flex;flex-direction:column;align-items:center;padding:10px;box-sizing:border-box";
    d.innerHTML = `<div style="align-self:stretch;display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><span data-nome style="font-weight:900;font-size:15px;padding:4px 10px;border-radius:999px;background:rgba(2,6,23,.7);border:2px solid ${CORES_JOGADORES[v.i % 8]}"></span><span data-canto style="font-weight:900;font-size:clamp(16px,3vw,30px);text-shadow:0 3px 0 #0009"></span></div><div data-item style="position:absolute;left:10px;top:46px"></div><div data-garagem style="text-align:center;margin-top:auto;margin-bottom:4px"></div><span data-info style="align-self:flex-start;margin-top:auto;font-weight:800;font-size:13px;padding:3px 9px;border-radius:8px;background:rgba(2,6,23,.6)"></span>`;
    camada.appendChild(d);
    return d;
  });
  const largadaEl = document.createElement("div");
  largadaEl.style.cssText = "position:absolute;inset:0;display:none;place-items:center;font-weight:900;font-size:min(22vw,180px);color:#facc15;text-shadow:0 6px 0 #0008";
  camada.appendChild(largadaEl);

  const garagem = { ativa: false, pronto: vagas.map(() => true), espera: 0, largada: 0, etapa: "veiculo" as "cenario" | "veiculo", cursor: 0 };
  let cenarioAtual = o.cenario?.atual ?? "";
  const escolherCenario = (id: string) => { if (!o.cenario || id === cenarioAtual) return; cenarioAtual = id; o.cenario.aoEscolher(id); };
  const cenarioEl = document.createElement("div");
  cenarioEl.style.cssText = "position:absolute;left:50%;top:12px;transform:translateX(-50%);display:none;text-align:center;padding:8px 18px;border-radius:16px;background:rgba(2,6,23,.78);border:1px solid rgba(255,255,255,.15);white-space:nowrap";
  camada.appendChild(cenarioEl);
  // Menu de cenário (tela inteira, antes da garagem): grade de cartões, P1 navega com o direcional e confirma com A.
  const menuEl = document.createElement("div");
  menuEl.style.cssText = "position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2vh,18px);padding:clamp(10px,3vw,36px);background:radial-gradient(ellipse at center,rgba(15,23,42,.55),rgba(2,6,23,.92));backdrop-filter:blur(5px);pointer-events:none";
  camada.appendChild(menuEl);
  const miniaturas = new Map<string, string>();
  const miniatura = (id: string) => { if (!o.cenario?.miniatura) return ""; let m = miniaturas.get(id); if (m === undefined) { m = o.cenario.miniatura(id); miniaturas.set(id, m); } return m; };
  // Até 8 cenários: 4 por linha; com mais (ex.: a opção Aleatória), 5 por linha para caber em duas.
  const COLUNAS = (o.cenario?.opcoes.length ?? 0) > 8 ? 5 : 4;
  const escolhas = vagas.map((_v, i) => opcoes[i % opcoes.length].id);
  const antes = vagas.map(() => ({ dir: null as string | null, a: false, b: false }));
  const escolher = (i: number, id: string) => { if (escolhas[i] === id) return; escolhas[i] = id; o.aoEscolher(i, id); };
  const nome = (id: string) => opcoes.find(x => x.id === id)?.nome ?? id;

  /** Telas desenhadas agora: na garagem, todas (para quem quiser entrar); na corrida, só de quem participa. */
  const ativas = () => { if (garagem.ativa) return vistas; const a = vistas.filter(v => participa[v.i]); return a.length ? a : vistas; };
  let ativasAntes = -1, larguraAntes = 0, alturaAntes = 0;
  function redimensionar() {
    const w = caixa.clientWidth, h = caixa.clientHeight;
    const lista = ativas(), n = lista.length;
    const rets = retangulosTelaDividida(w, h, n);
    if (!rets) { ativasAntes = -1; return false; }
    renderer.setSize(w, h);
    ativasAntes = n; larguraAntes = w; alturaAntes = h;
    temMapa = n === 3;
    const gx = n > 1 ? rets[1].x - rets[0].w : 0;
    const gy = n > 2 ? rets[2].y - rets[0].h : 0;
    const corte = `<div style="position:absolute;left:${rets[0].w}px;top:0;bottom:0;width:${gx}px;background:#020617"></div>`;
    linhas.innerHTML = n <= 1 ? "" : n === 2 ? corte : `${corte}<div style="position:absolute;top:${rets[0].h}px;left:0;right:0;height:${gy}px;background:#020617"></div>`;
    vistas.forEach((v, k) => {
      const pos = lista.indexOf(v);
      rotulos[k].style.display = pos < 0 ? "none" : "flex";
      if (pos < 0) return;
      v.ret = rets[pos];
      v.camera.aspect = v.ret.w / v.ret.h; v.camera.updateProjectionMatrix();
      Object.assign(rotulos[k].style, { left: `${v.ret.x}px`, top: `${v.ret.y}px`, width: `${v.ret.w}px`, height: `${v.ret.h}px` });
    });
    const r = temMapa ? rets[3] : { x: 0, y: 0, w, h };
    Object.assign(retMapa, r);
    cameraMapa.aspect = r.w / r.h; cameraMapa.updateProjectionMatrix();
    return true;
  }

  return {
    vistas, cameraMapa, garagem, escolhas, participa,
    get temMapa() { return temMapa; },
    /** Para o jogo saber se a câmera deve girar em volta do veículo (garagem) ou perseguir. */
    get naGaragem() { return garagem.ativa; },
    get naLargada() { return garagem.largada > 0; },
    get cenario() { return cenarioAtual; },
    redimensionar,
    nomeEscolha: nome,
    /** Nova rodada: garagem só quando há alguém de carne e osso; bots sorteiam. */
    iniciar() {
      vistas.forEach(v => { v.pronta = false; });
      garagem.ativa = vagas.some(v => !v.bot);
      garagem.pronto = vagas.map(v => !!v.bot);
      vagas.forEach((v, i) => { participa[i] = !!v.bot || i === anfitriao || !!v.privada; });
      garagem.espera = 0;
      garagem.largada = garagem.ativa ? 0 : 3 * 60;
      garagem.etapa = o.cenario && anfitriao >= 0 ? "cenario" : "veiculo";
      garagem.cursor = Math.max(0, o.cenario?.opcoes.findIndex(x => x.id === cenarioAtual) ?? 0);
      vagas.forEach((v, i) => { if (v.bot) escolher(i, opcoes[Math.floor(Math.random() * opcoes.length)].id); });
    },
    /** Start de um jogador: na garagem, entra na corrida (e não abre as configurações). Devolve se usou o Start. */
    entrar(i: number) {
      if (!garagem.ativa || !vagas[i] || vagas[i].bot) return false;
      if (!participa[i]) { participa[i] = true; garagem.pronto[i] = false; som.moeda(); }
      return true;
    },
    /** Um passo da garagem ou da contagem. Devolve true enquanto a corrida ainda não pode andar. */
    passo(entradas: Entrada[]) {
      if (garagem.ativa && garagem.etapa === "cenario" && o.cenario) {
        garagem.espera++;
        const ops = o.cenario.opcoes, en = entradas[anfitriao] ?? { direcao: null, a: false, b: false }, ant = antes[anfitriao];
        const dir = en.direcao ?? (en.eixoX !== undefined && Math.abs(en.eixoX) > 0.6 ? (en.eixoX > 0 ? "direita" : "esquerda") : en.eixoY !== undefined && Math.abs(en.eixoY) > 0.6 ? (en.eixoY > 0 ? "baixo" : "cima") : null);
        if (dir && dir !== ant.dir) {
          const passoDir = dir === "direita" ? 1 : dir === "esquerda" ? -1 : dir === "baixo" ? COLUNAS : -COLUNAS;
          garagem.cursor = (garagem.cursor + passoDir + ops.length * 4) % ops.length;
          som.clique();
        }
        if ((en.a && !ant.a) || garagem.espera > 30 * 60) {
          escolherCenario(ops[garagem.cursor].id);
          garagem.etapa = "veiculo"; garagem.espera = 0; som.moeda();
        }
        antes[anfitriao] = { dir, a: en.a, b: en.b };
        // Os outros só esperam; o "antes" deles acompanha para um A apertado aqui não vazar para a garagem.
        vagas.forEach((v, i) => { if (!v.bot && i !== anfitriao) { const e2 = entradas[i]; antes[i] = { dir: e2?.direcao ?? null, a: !!e2?.a, b: !!e2?.b }; } });
        return true;
      }
      if (garagem.ativa) {
        garagem.espera++;
        vagas.forEach((v, i) => {
          if (v.bot) return;
          const en = entradas[i] ?? { direcao: null, a: false, b: false }, ant = antes[i];
          if (!participa[i]) {
            if (en.a && !ant.a) { participa[i] = true; garagem.pronto[i] = false; som.moeda(); }
            antes[i] = { dir: en.direcao ?? null, a: en.a, b: en.b };
            return;
          }
          const dir = en.direcao ?? (en.eixoX !== undefined && Math.abs(en.eixoX) > 0.6 ? (en.eixoX > 0 ? "direita" : "esquerda") : en.eixoY !== undefined && Math.abs(en.eixoY) > 0.6 ? (en.eixoY > 0 ? "baixo" : "cima") : null);
          if (!garagem.pronto[i] && dir !== ant.dir && (dir === "esquerda" || dir === "direita")) {
            const k = opcoes.findIndex(x => x.id === escolhas[i]);
            escolher(i, opcoes[(k + (dir === "direita" ? 1 : opcoes.length - 1)) % opcoes.length].id);
            som.clique();
          }
          if (en.a && !ant.a && !garagem.pronto[i]) { garagem.pronto[i] = true; som.moeda(); }
          else if (en.b && !ant.b && garagem.pronto[i]) garagem.pronto[i] = false;
          else if (en.b && !ant.b && o.cenario && i === anfitriao) { garagem.etapa = "cenario"; garagem.espera = 0; som.clique(); }
          antes[i] = { dir, a: en.a, b: en.b };
        });
        if (vagas.every((_v, i) => !participa[i] || garagem.pronto[i]) || garagem.espera > 30 * 60) {
          garagem.ativa = false; garagem.largada = 3 * 60; som.contagem();
          o.aoLargar?.(participa.slice());
          redimensionar();
        }
        return true;
      }
      if (garagem.largada > 0) {
        garagem.largada--;
        if (garagem.largada > 0 && garagem.largada % 60 === 0) som.contagem();
        if (garagem.largada === 0) som.contagem(true);
        return garagem.largada > 0;
      }
      return false;
    },
    /** Desenha cada tela; `antesDe` deixa o jogo ajustar a cena para o dono daquela câmera (-1 = mapa). */
    renderizar(cena: THREE.Scene, antesDe: (dono: number, camera: THREE.PerspectiveCamera) => void) {
      const alt = caixa.clientHeight, larg = caixa.clientWidth;
      const lista = ativas();
      if (lista.length !== ativasAntes || larg !== larguraAntes || alt !== alturaAntes) {
        if (!redimensionar()) return;
      }
      renderer.setScissorTest(true);
      const uma = (cam: THREE.PerspectiveCamera, r: Ret, dono: number) => {
        antesDe(dono, cam);
        renderer.setViewport(r.x, alt - r.y - r.h, r.w, r.h);
        renderer.setScissor(r.x, alt - r.y - r.h, r.w, r.h);
        renderer.render(cena, cam);
      };
      if (!vistas.length) uma(cameraMapa, { x: 0, y: 0, w: larg, h: alt }, -1);
      lista.forEach(v => uma(v.camera, v.ret, v.i));
      if (temMapa) uma(cameraMapa, retMapa, -1);
      renderer.setScissorTest(false);
    },
    /** Textos de cada tela: info embaixo, canto (posição) em cima à direita. */
    textos(info: (i: number) => string, canto: (i: number) => string = () => "", item?: (i: number) => string) {
      vistas.forEach((v, k) => {
        const d = rotulos[k];
        (d.querySelector("[data-nome]") as HTMLElement).textContent = nomeDaVagaJogo(vagas, v.i);
        const inf = d.querySelector("[data-info]") as HTMLElement;
        inf.style.display = garagem.ativa ? "none" : "";
        inf.textContent = garagem.ativa ? "" : info(v.i);
        (d.querySelector("[data-canto]") as HTMLElement).textContent = garagem.ativa ? "" : canto(v.i);
        const it = d.querySelector("[data-item]") as HTMLElement, htmlItem = !garagem.ativa && item ? item(v.i) : "";
        if (it.dataset.html !== htmlItem) { it.innerHTML = htmlItem; it.dataset.html = htmlItem; }
        const g = d.querySelector("[data-garagem]") as HTMLElement;
        if (garagem.ativa && garagem.etapa === "veiculo" && !vagas[v.i]?.bot && !participa[v.i]) {
          const html = `<div style="display:inline-block;padding:14px 20px;border-radius:18px;background:rgba(2,6,23,.82);border:2px dashed rgba(255,255,255,.35)"><div style="font-weight:900;font-size:clamp(18px,3vw,30px)">Aperte Start para entrar</div><div style="font-weight:700;font-size:13px;opacity:.8;margin-top:4px">ou A · se ninguém entrar, este kart corre como bot</div></div>`;
          if (g.dataset.html !== html) { g.innerHTML = html; g.dataset.html = html; }
        } else if (garagem.ativa && garagem.etapa === "veiculo" && !vagas[v.i]?.bot) {
          const pronto = garagem.pronto[v.i];
          const k = opcoes.findIndex(x => x.id === escolhas[v.i]);
          const pontos = opcoes.map((_x, j) => `<span style="display:inline-block;width:${j === k ? 18 : 8}px;height:8px;border-radius:9px;margin:0 2px;background:${j === k ? "#facc15" : "rgba(255,255,255,.35)"}"></span>`).join("");
          const dica = pronto ? "Pronto! B troca" : `← → troca · A confirma${o.cenario && v.i === anfitriao ? " · B volta à pista" : ""}`;
          const html = `<div style="display:inline-block;padding:10px 18px 12px;border-radius:18px;background:linear-gradient(180deg,rgba(2,6,23,.35),rgba(2,6,23,.82));border:1px solid rgba(255,255,255,.14)"><div style="font-weight:800;font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.8">${o.titulo}</div><div style="font-weight:900;font-size:clamp(20px,4vw,40px);text-shadow:0 3px 0 #0008">${pronto ? "" : "◀ "}${nome(escolhas[v.i])}${pronto ? "" : " ▶"}</div><div style="margin:2px 0 4px">${pontos}</div>${o.ficha ? o.ficha(escolhas[v.i]) : ""}<div style="display:inline-block;font-weight:800;font-size:13px;padding:4px 12px;border-radius:999px;background:${pronto ? "#16a34a" : "rgba(255,255,255,.12)"}">${dica}</div></div>`;
          if (g.dataset.html !== html) { g.innerHTML = html; g.dataset.html = html; }
        } else if (g.dataset.html) { g.innerHTML = ""; g.dataset.html = ""; }
      });
      if (o.cenario && garagem.ativa && garagem.etapa === "cenario") {
        const ops = o.cenario.opcoes, resta = Math.max(0, 30 - Math.floor(garagem.espera / 60));
        const cartoes = ops.map((op, j) => {
          const sel = j === garagem.cursor, cor = op.cor ?? "#facc15", img = miniatura(op.id);
          return `<div style="position:relative;border-radius:16px;overflow:hidden;background:#0f172a;border:3px solid ${sel ? "#facc15" : "rgba(255,255,255,.12)"};transform:scale(${sel ? 1.06 : 1});box-shadow:${sel ? "0 0 0 4px rgba(250,204,21,.25),0 14px 30px rgba(0,0,0,.5)" : "0 6px 16px rgba(0,0,0,.35)"};transition:transform .15s,border-color .15s"><div style="aspect-ratio:16/10;background:${img ? `url(${img}) center/cover` : cor}"></div><div style="padding:6px 10px 8px;background:linear-gradient(90deg,${cor}66,transparent)"><div style="font-weight:900;font-size:clamp(12px,1.6vw,18px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${op.nome}</div>${op.descricao ? `<div style="font-size:11px;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${op.descricao}</div>` : ""}</div></div>`;
        }).join("");
        const html = `<div style="text-align:center"><div style="font-weight:800;font-size:13px;letter-spacing:.18em;text-transform:uppercase;opacity:.75">${o.cenario.titulo} · ${escaparHtml(nomeDaVagaJogo(vagas, anfitriao))} escolhe</div><div style="font-weight:900;font-size:clamp(22px,4vw,44px);text-shadow:0 4px 0 #0008">${ops[garagem.cursor]?.nome ?? ""}</div></div><div style="display:grid;grid-template-columns:repeat(${COLUNAS},minmax(0,1fr));gap:clamp(8px,1.4vw,18px);width:min(100%,1100px)">${cartoes}</div><div style="font-weight:800;font-size:14px;padding:6px 16px;border-radius:999px;background:rgba(255,255,255,.1)">✥ escolhe · A confirma · ${resta}s</div>`;
        if (menuEl.dataset.html !== html) { menuEl.innerHTML = html; menuEl.dataset.html = html; }
        menuEl.style.display = "flex";
      } else menuEl.style.display = "none";
      cenarioEl.style.display = "none";
      if (garagem.largada > 0) { largadaEl.style.display = "grid"; largadaEl.textContent = String(Math.ceil(garagem.largada / 60)); }
      else largadaEl.style.display = "none";
    },
    /** Celulares espelham a garagem e as escolhas da TV. */
    extra(): ExtraTela { return { garagem: { ...garagem, pronto: garagem.pronto.slice() }, escolhas: escolhas.slice(), cenario: cenarioAtual, participa: participa.slice() }; },
    aplicarExtra(x: ExtraTela | undefined) {
      if (!x) return;
      if (x.garagem) Object.assign(garagem, x.garagem, { etapa: x.garagem.etapa ?? "veiculo", cursor: x.garagem.cursor ?? 0 });
      x.escolhas?.forEach((id, i) => { if (opcoes.some(op => op.id === id)) escolher(i, id); });
      // O estado recebido já contém a pista real. Não sortear ou reiniciar ao espelhar/restaurar.
      if (x.cenario && o.cenario?.opcoes.some(op => op.id === x.cenario)) cenarioAtual = x.cenario;
      x.participa?.forEach((p, i) => { if (i < participa.length) participa[i] = p; });
    },
    destruir() { camada.remove(); },
  };
}
