import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import * as THREE from "three";
import { ArrowLeftToLine, Radio, Settings2, UsersRound } from "lucide-react";
import { DESEMPENHO_KART, PISTAS_KART_IDS } from "@/react-app/utils/games/kart";
import { arteComVersao, CAPAS_JOGOS } from "@/react-app/utils/games/capasJogos";
import { JOGOS } from "@/react-app/utils/games/catalogo";
import { CapaProcedural } from "../../central/CapaJogo";
import { CORES_JOGADORES } from "../../central/sprites";
import { MODELOS_KART, criarFabricaKarts } from "./modelosKart";
import { DESCRICAO_PISTA, PISTAS_KART, miniaturaPista, texturaCaixa } from "./motorKart";
import "./menuKart.css";

type Tela = "titulo" | "opcoes" | "salas";
const ITENS = [
  { id: "online", texto: "Jogar online", dica: "Largar", Icone: Radio },
  { id: "opcoes", texto: "Opções da partida", dica: "Oficina", Icone: Settings2 },
  { id: "salas", texto: "Salas disponíveis", dica: "Grid", Icone: UsersRound },
  { id: "voltar", texto: "Voltar à biblioteca", dica: "Estacionar", Icone: ArrowLeftToLine },
] as const;
const RISCOS = Array.from({ length: 14 }, (_v, i) => ({ "--y": `${(i * 37) % 100}%`, "--w": `${18 + ((i * 53) % 30)}vw`, "--d": `${1.1 + ((i * 29) % 13) / 10}s`, "--a": `${-((i * 41) % 20) / 10}s` }) as CSSProperties);

/**
 * Vitrine 3D do menu: o kart do jogo (com piloto de capacete) girando numa plataforma, trocando de modelo e de cor,
 * com caixas de item flutuando, barreiras coloridas e balões, como na pista.
 */
function Vitrine({ aoTrocar }: { aoTrocar: (indice: number) => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [capaFalhou, setCapaFalhou] = useState(false);
  const trocar = useRef(aoTrocar);
  trocar.current = aoTrocar;
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { el.dataset.fallback = "true"; return; }
    delete el.dataset.fallback;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const descartar: { dispose(): void }[] = [];
    const guardar = <T extends { dispose(): void }>(x: T) => { descartar.push(x); return x; };
    const cena = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
    camera.position.set(8.6, 3.6, 8.6);
    camera.lookAt(0, 1.0, 0);
    cena.add(new THREE.HemisphereLight(0xffe2c4, 0x1b1530, 1.4));
    const chave = new THREE.DirectionalLight(0xffb27a, 2.2); chave.position.set(-4, 6, 3); cena.add(chave);
    const recorte = new THREE.DirectionalLight(0x2dd4bf, 2.4); recorte.position.set(3, 3, -5); cena.add(recorte);
    const frente = new THREE.DirectionalLight(0xffffff, 0.8); frente.position.set(6, 3, 6); cena.add(frente);

    // Plataforma giratória com anel de luz e zebra.
    const plataforma = new THREE.Group();
    const base = new THREE.Mesh(guardar(new THREE.CylinderGeometry(2.6, 2.75, 0.3, 48)), guardar(new THREE.MeshStandardMaterial({ color: "#1f2230", metalness: 0.7, roughness: 0.35 })));
    base.position.y = -0.15; plataforma.add(base);
    const anel = new THREE.Mesh(guardar(new THREE.TorusGeometry(2.62, 0.05, 8, 64)), guardar(new THREE.MeshBasicMaterial({ color: "#2dd4bf" })));
    anel.rotation.x = Math.PI / 2; anel.position.y = 0.01; plataforma.add(anel);
    for (let k = 0; k < 24; k++) {
      const z = new THREE.Mesh(guardar(new THREE.BoxGeometry(0.62, 0.06, 0.18)), guardar(new THREE.MeshStandardMaterial({ color: k % 2 ? "#dc2626" : "#f8fafc", roughness: 0.6 })));
      const a = (k / 24) * Math.PI * 2; z.position.set(Math.cos(a) * 2.3, 0.02, Math.sin(a) * 2.3); z.rotation.y = -a + Math.PI / 2; plataforma.add(z);
    }
    cena.add(plataforma);

    // Barreiras laranja/teal/branco atrás e balões.
    const cores = ["#f97316", "#0d9488", "#f1f5f9"];
    for (let k = 0; k < 9; k++) {
      const b = new THREE.Mesh(guardar(new THREE.BoxGeometry(1.3, 0.7, 0.25)), guardar(new THREE.MeshStandardMaterial({ color: cores[k % 3], roughness: 0.45 })));
      const a = -2.35 + k * 0.32;
      b.position.set(Math.cos(a) * 5, 0.35, Math.sin(a) * 5); b.rotation.y = -a - Math.PI / 2;
      cena.add(b);
    }
    const baloes: THREE.Mesh[] = [];
    ["#f97316", "#2dd4bf", "#f472b6", "#facc15"].forEach((c, k) => {
      const m = new THREE.Mesh(guardar(new THREE.SphereGeometry(0.42, 16, 12)), guardar(new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, emissive: c, emissiveIntensity: 0.15 })));
      m.scale.y = 1.2; m.position.set(-2.6 + k * 0.55, 2.6 + (k % 2) * 0.5, -2.2 - k * 0.3); cena.add(m); baloes.push(m);
    });

    // Caixas de item flutuando.
    const tex = guardar(texturaCaixa(false));
    const matCaixa = guardar(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 0.5, transparent: true, opacity: 0.9 }));
    const caixas = [[-2.9, 1.7, 1.2], [1.6, 2.4, -2.6], [3.1, 1.1, 0.4]].map(([x, y, z]) => {
      const m = new THREE.Mesh(guardar(new THREE.BoxGeometry(0.75, 0.75, 0.75)), matCaixa); m.position.set(x, y, z); cena.add(m); return m;
    });

    // Kart da vitrine: alterna os modelos e as cores dos jogadores.
    const fabrica = criarFabricaKarts(guardar);
    const pinturas = MODELOS_KART.map((_m, i) => guardar(new THREE.MeshStandardMaterial({ color: CORES_JOGADORES[i % 8], roughness: 0.28, metalness: 0.45 })));
    const detalhes = MODELOS_KART.map((_m, i) => guardar(new THREE.MeshStandardMaterial({ color: new THREE.Color(CORES_JOGADORES[i % 8]).offsetHSL(0, 0, -0.22), roughness: 0.4 })));
    const suporte = new THREE.Group(); cena.add(suporte);
    let indice = 0, kart = fabrica.montar(MODELOS_KART[0].id, pinturas[0], detalhes[0]);
    kart.g.scale.setScalar(1.25); suporte.add(kart.g);
    let trocaEm = 3.6, pulo = 0;

    const tamanho = () => {
      const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h); camera.aspect = w / h;
      // Tela estreita: a câmera recua para a plataforma inteira (≈ 6 de largura) caber na largura visível.
      const largura = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
      const dist = Math.max(12.2, 7.4 / largura);
      camera.position.set(dist * 0.69, 3.6 * (dist / 12.2), dist * 0.69);
      camera.lookAt(0, 1.0, 0);
      camera.updateProjectionMatrix();
    };
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    tamanho();
    if (reduzido) renderer.render(cena, camera);
    const obs = new ResizeObserver(() => { tamanho(); if (reduzido) renderer.render(cena, camera); }); obs.observe(el);
    let t = 0, ultimo = performance.now(), quadro = 0;
    const laco = (agora: number) => {
      const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora; t += dt;
      plataforma.rotation.y = t * 0.5; suporte.rotation.y = t * 0.5;
      trocaEm -= dt;
      if (trocaEm <= 0) {
        trocaEm = 3.6; pulo = 0.45;
        indice = (indice + 1) % MODELOS_KART.length;
        suporte.remove(kart.g);
        kart = fabrica.montar(MODELOS_KART[indice].id, pinturas[indice], detalhes[indice]);
        kart.g.scale.setScalar(1.25); suporte.add(kart.g);
        trocar.current(indice);
      }
      if (pulo > 0) { pulo = Math.max(0, pulo - dt); const p = pulo / 0.45; suporte.position.y = Math.sin(p * Math.PI) * 0.5; suporte.rotation.y += p * p * Math.PI * 2; } else suporte.position.y = 0;
      kart.chamas.forEach(c => { c.visible = pulo > 0 || Math.sin(t * 2) > 0.6; c.scale.y = 0.4 + Math.random() * 0.5; });
      caixas.forEach((c, k) => { c.rotation.set(t * 0.8 + k, t * 1.2, 0.3); c.position.y = [1.7, 2.4, 1.1][k] + Math.sin(t * 2 + k) * 0.15; });
      baloes.forEach((b, k) => { b.position.y = 2.6 + (k % 2) * 0.5 + Math.sin(t * 1.5 + k) * 0.15; });
      renderer.render(cena, camera);
      quadro = requestAnimationFrame(laco);
    };
    if (!reduzido) quadro = requestAnimationFrame(laco);
    return () => { cancelAnimationFrame(quadro); obs.disconnect(); descartar.forEach(d => d.dispose()); renderer.dispose(); renderer.domElement.remove(); };
  }, []);
  return <div ref={caixa} className="mk-vitrine__cena" aria-hidden="true"><div className="mk-vitrine__capa">{CAPAS_JOGOS.kart && !capaFalhou ? <img alt="" src={arteComVersao(CAPAS_JOGOS.kart)} onError={() => setCapaFalhou(true)} /> : <CapaProcedural jogo={JOGOS.find(j => j.id === "kart")!} />}</div></div>;
}

/** Menu próprio do Nord Kart: grid de largada, vitrine 3D do kart, faixa de pistas e abertura com semáforo. */
export default function MenuKart({ nome, opcoes, online, salas, voltar, abrirOnline, cancelarOnline, chamada }: {
  nome: string; opcoes: ReactNode; online: ReactNode; salas: ReactNode; chamada: string;
  voltar: () => void; abrirOnline: () => void; cancelarOnline: () => void;
}) {
  const [tela, setTela] = useState<Tela>("titulo");
  const [indice, setIndice] = useState(0);
  const [modelo, setModelo] = useState(0);
  const botoes = useRef<Array<HTMLButtonElement | null>>([]);
  const painel = useRef<HTMLHeadingElement>(null);
  const menu = useRef<HTMLElement>(null);
  const acoes = useRef({ voltar, cancelarOnline, online });
  acoes.current = { voltar, cancelarOnline, online };
  const atual = useRef(0);
  const [miniaturas] = useState(() => PISTAS_KART_IDS.map(id => ({ id, img: miniaturaPista(id) })));

  useEffect(() => {
    if (tela !== "titulo") painel.current?.focus({ preventScroll: true });
    else botoes.current[atual.current]?.focus({ preventScroll: true });
    let anterior: number | null = null;
    let bloqueadoModal=false;
    const timer = window.setInterval(() => {
      const controle = Array.from(navigator.getGamepads?.() ?? []).find(p => p?.connected && p.mapping === "standard");
      if (document.querySelector("dialog[open]")) { bloqueadoModal=true;anterior=null;return; }
      if (!controle || !document.hasFocus()) { anterior = null; return; }
      const tecla = controle.buttons[1]?.pressed ? 4
        : controle.buttons[12]?.pressed || (controle.axes[1] ?? 0) < -0.6 ? 1
        : controle.buttons[13]?.pressed || (controle.axes[1] ?? 0) > 0.6 ? 2
        : controle.buttons[0]?.pressed || controle.buttons[9]?.pressed ? 3
        : controle.buttons[14]?.pressed || (controle.axes[0] ?? 0) < -0.6 ? 5
        : controle.buttons[15]?.pressed || (controle.axes[0] ?? 0) > 0.6 ? 6 : 0;
      if(bloqueadoModal){ if(tecla===0){bloqueadoModal=false;anterior=0;} return; }
      if (anterior !== null && tecla !== anterior && tecla) {
        if (tecla === 4) {
          if (tela !== "titulo") { acoes.current.cancelarOnline(); setTela("titulo"); }
          else if (acoes.current.online) acoes.current.cancelarOnline();
          else acoes.current.voltar();
        } else if (tela === "titulo" && !acoes.current.online) {
          if (tecla === 3) botoes.current[atual.current]?.click();
          else if (tecla <= 2) botoes.current[(atual.current + (tecla === 1 ? -1 : 1) + ITENS.length) % ITENS.length]?.focus();
        } else {
          const area = menu.current?.querySelector(tela === "titulo" ? ".mk-online" : ".mk-painel");
          const itens = Array.from(area?.querySelectorAll<HTMLElement>("button:not(:disabled),select:not(:disabled),input:not(:disabled),a[href]") ?? []).filter(el => el.getClientRects().length);
          const ativo = document.activeElement;
          const i = itens.indexOf(ativo as HTMLElement);
          if ((tecla === 1 || tecla === 2) && itens.length) itens[(i < 0 ? (tecla === 1 ? itens.length - 1 : 0) : (i + (tecla === 1 ? -1 : 1) + itens.length) % itens.length)].focus();
          else if (tecla === 3 && i >= 0 && !(ativo instanceof HTMLSelectElement)) itens[i].click();
          else if ((tecla === 5 || tecla === 6) && i >= 0 && ativo instanceof HTMLSelectElement) {
            const n = ativo.options.length;
            if (n) { ativo.selectedIndex = (ativo.selectedIndex + (tecla === 5 ? -1 : 1) + n) % n; ativo.dispatchEvent(new Event("change", { bubbles: true })); }
          }
        }
      }
      anterior = tecla;
    }, 70);
    return () => window.clearInterval(timer);
  }, [tela]);

  const abrir = (id: (typeof ITENS)[number]["id"]) => {
    if (id === "voltar") voltar();
    else if (id === "online") { if (!online) abrirOnline(); }
    else { cancelarOnline(); setTela(id); }
  };
  const retornar = () => { cancelarOnline(); setTela("titulo"); };
  const m = MODELOS_KART[modelo], d = DESEMPENHO_KART[m.id];
  const barra = (rotulo: string, v: number) => <div className="mk-barra"><span>{rotulo}</span><i><b style={{ width: `${Math.round(((v - 0.82) / 0.4) * 100)}%` }} /></i></div>;

  return (
    <section ref={menu} className="mk" aria-label={`Menu de ${nome}`} onKeyDown={e => {
      if (e.key === "Escape" && !(e.target instanceof HTMLSelectElement)) { e.preventDefault(); e.stopPropagation(); if (tela === "titulo" && !online) voltar(); else retornar(); return; }
      if (tela !== "titulo" || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
      e.preventDefault();
      botoes.current[(atual.current + (e.key === "ArrowUp" ? -1 : 1) + ITENS.length) % ITENS.length]?.focus();
    }}>
      <div className="mk-fundo" aria-hidden="true" />
      <div className="mk-velocidade" aria-hidden="true">{RISCOS.map((s, i) => <span key={i} style={s} />)}</div>
      <div className="mk-intro" aria-hidden="true">
        <div className="mk-semaforo">{[0, 1, 2, 3, 4].map(i => <span key={i} style={{ "--i": i } as CSSProperties} />)}</div>
        <b>{nome}</b>
      </div>

      {tela === "titulo" ? <div className="mk-palco">
        <header className="mk-titulo">
          <p className="mk-selo">Nord Games · Garagem dos karts</p>
          <h1 aria-label={nome}>{Array.from(nome).map((c, i) => <span key={i} aria-hidden="true" style={{ "--i": i } as CSSProperties}>{c === " " ? "\u00a0" : c}</span>)}</h1>
          <div className="mk-xadrez" aria-hidden="true" />
          <p className="mk-chamada">{chamada}</p>
        </header>

        <nav className="mk-grid" aria-label={`Comandos de ${nome}`}>
          {ITENS.map(({ id, texto, dica, Icone }, i) => (
            <button key={id} type="button" ref={el => { botoes.current[i] = el; }} className="mk-posicao" data-current={indice === i} style={{ "--i": i } as CSSProperties}
              onFocus={() => { atual.current = i; setIndice(i); }} onMouseEnter={() => botoes.current[i]?.focus({ preventScroll: true })} onClick={() => abrir(id)}>
              <span className="mk-posicao__num" aria-hidden="true">P{i + 1}</span>
              <Icone className="mk-posicao__icone" aria-hidden="true" />
              <b>{texto}</b>
              <small aria-hidden="true">{dica}</small>
            </button>
          ))}
          {online && <div className="mk-online">{online}</div>}
        </nav>

        <figure className="mk-vitrine">
          <Vitrine aoTrocar={setModelo} />
          <figcaption className="mk-ficha" aria-live="off">
            <span className="mk-ficha__rotulo">Na vitrine</span>
            <strong key={m.id}>{m.nome}</strong>
            {barra("Velocidade", d.velocidade)}{barra("Aceleração", d.aceleracao)}{barra("Curva", d.curva)}
          </figcaption>
        </figure>

        <p className="mk-rodape">↑ ↓ escolhe · A / Enter confirma · B / Esc volta</p>
      </div> : <div className="mk-painel">
        <header><p className="mk-selo">{nome} · Garagem dos karts</p>
          <h2 ref={painel} tabIndex={-1}>{tela === "opcoes" ? "Opções da partida" : "Salas disponíveis"}</h2></header>
        {tela === "opcoes" ? opcoes : salas}
        <button type="button" onClick={retornar} className="mk-voltar" data-voltar-fechar>‹ Voltar ao menu</button>
      </div>}

      <div className="mk-pistas" aria-hidden="true">
        <div className="mk-pistas__trilho">
          {[...miniaturas, ...miniaturas].map(({ id, img }, k) => (
            <div key={k} className="mk-pista" style={{ "--cor": PISTAS_KART[id].barreira[0] } as CSSProperties}>
              <img src={img} alt="" /><span><b>{PISTAS_KART[id].nome}</b><small>{DESCRICAO_PISTA[id]}</small></span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
