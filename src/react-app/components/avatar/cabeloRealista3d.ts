import * as T from "three";
import type { Mecha3d } from "./mechasEstudio3d";

/**
 * Cabelo por fios: milhares de fios finos que nascem do couro cabeludo e seguem o penteado, com shader próprio
 * (modelo de Kajiya-Kay com dois brilhos deslocados ao longo do fio, raiz sombreada e variação de cor por fio).
 * Os fios são fitas que sempre encaram a câmera, afinando até a ponta; não precisam de textura nem de transparência.
 */
export type PontoEscalpo = (u: number, ang: number, extra?: number) => number[];
export interface OpcoesCabelo {
  /** Ponto do casco do penteado: u vai do alto da cabeça (0) até a linha do cabelo (1); ang é o azimute. */
  ponto: PontoEscalpo;
  corte: string;
  cor: string;
  grisalho: boolean;
  /** Guias das partes compridas (rabo, coque, longo…); cada uma vira um feixe de fios. */
  guias: readonly Mecha3d[];
  detalhe: boolean;
  curto: boolean;
  linhaNatural?: boolean;
  /** Centro da cabeça (para pentear e fazer o cabelo solto cair por fora dela). */
  centro?: number[];
  /** Empurra um ponto para fora do corpo (ombros, costas, peito e roupa); devolve a direção do empurrão, se houve. */
  colisao?: (p: T.Vector3) => T.Vector3 | null;
}

const ruido = (i: number) => { const n = Math.sin(i * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const CACHEADOS = ["afro", "cacheado", "cachosLongos", "ondulado", "ondasLongas"];
/** Cortes soltos: cada fio nasce no couro cabeludo, desce colado à cabeça e cai com a gravidade. */
const SOLTOS: Record<string, { comp: number; franja: number; onda: number; cacho: number }> = {
  longo: { comp: .33, franja: 0, onda: .003, cacho: 0 },
  longoLiso: { comp: .33, franja: .006, onda: .002, cacho: 0 },
  chanel: { comp: .085, franja: 0, onda: .002, cacho: 0 },
  ondasLongas: { comp: .34, franja: 0, onda: .016, cacho: 0 },
  cachosLongos: { comp: .26, franja: 0, onda: 0, cacho: .011 },
};

export function cabeloRealista(o: OpcoesCabelo) {
  const pos: number[] = [], tan: number[] = [], lado: number[] = [], larg: number[] = [], vv: number[] = [], cor: number[] = [], semente: number[] = [], balanco: number[] = [], idx: number[] = [];
  const v = (p: number[]) => new T.Vector3(p[0], p[1], p[2]);
  const t0 = new T.Vector3();
  /** Uma fita por fio: dois vértices por ponto, mesma linha central; o shader abre a largura de frente para a câmera. */
  /** `peso`: quanto cada ponto balança (0 = preso ao couro; a ponta solta chega a 1). */
  function fio(pts: T.Vector3[], largura: number, c: T.Color, s: number, peso: (j: number) => number = j => .12 * (j / (pts.length - 1)) ** 2) {
    const base = pos.length / 3;
    pts.forEach((p, j) => {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)];
      t0.subVectors(b, a).normalize();
      const t = j / (pts.length - 1), w = largura * (1 - T.MathUtils.smoothstep(t, .55, 1) * .92);
      const q = peso(j);
      for (const l of [-1, 1]) { pos.push(p.x, p.y, p.z); tan.push(t0.x, t0.y, t0.z); lado.push(l); larg.push(w); vv.push(t); cor.push(c.r, c.g, c.b); semente.push(s); balanco.push(q); }
      if (j < pts.length - 1) { const k = base + j * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    });
  }
  const base = new T.Color(o.cor), branco = new T.Color("#dcdad4"), claro = base.clone().lerp(new T.Color("#f3dcb0"), .28);
  const corDoFio = (r: number) => {
    const c = base.clone().multiplyScalar(.86 + .24 * ruido(r * 3.1));
    if (ruido(r * 5.7) < .08) c.lerp(claro, .35); // fios queimados de sol
    if (o.grisalho && ruido(r * 7.3) < .5) c.copy(branco).multiplyScalar(.85 + .2 * ruido(r));
    return c;
  };
  const cacheado = CACHEADOS.includes(o.corte), afro = o.corte === "afro";
  const largura = o.detalhe ? .00052 : (o.linhaNatural?.00048:.0011);

  const solto = SOLTOS[o.corte];
  if (solto) cabeloSolto(solto);
  // 1) Camada rente ao couro: fios penteados do alto da cabeça para a linha do cabelo.
  const preso = !solto && o.guias.some(g => g.pontos.length >= 2);
  const raizes = solto || preso ? 0 : o.detalhe ? (o.curto ? 7000 : 9500) : o.linhaNatural ? 3350 : 2400;
  const segmentos = o.curto ? 3 : 7;
  for (let i = 0; i < raizes; i++) {
    const u0 = Math.sqrt(ruido(i + .5)) * .985, ang = ruido(i + 1.7) * Math.PI * 2;
    const comp = o.curto ? .05 + .05 * ruido(i + 2.9) : afro ? .12 + .06 * ruido(i + 2.9) : .2 + .2 * ruido(i + 2.9);
    const deriva = (ruido(i + 4.1) - .5) * (o.corte === "lateral" ? .5 : .22) + (o.corte === "lateral" ? .18 : o.linhaNatural ? .32 : 0);
    const amp = afro ? .045 : cacheado ? .022 : .004, fase = ruido(i + 6.3) * 6.28;
    // Linha do cabelo: parte dos fios nasce na própria borda (com recorte irregular) e é penteada para trás,
    // então a borda mostra raízes finas em vez de um degrau de pontas.
    if(o.linhaNatural && u0>.86 && ruido(i+23) < .62*T.MathUtils.smoothstep(u0,.86,.99)) continue;
    const borda = ruido(i + 8.8) < (o.curto ? .3 : .26), limite = .955 + .04 * ruido(i + 3.3);
    const inicio = borda && o.linhaNatural ? .87+.12*ruido(i+5.5) : borda ? .955 + .07 * ruido(i + 5.5) - .025 * Math.abs(Math.sin(ang * 3 + ruido(i) * .6)) : u0;
    const pts: T.Vector3[] = [];
    for (let j = 0; j <= segmentos; j++) {
      const t = j / segmentos, u = borda ? inicio - comp * .8 * t : Math.min(limite, u0 + comp * t);
      const a = ang + deriva * t + amp * Math.sin(t * (afro ? 14 : 9) + fase);
      const ergue = .00025 + .0011 * Math.sin(Math.PI * t) * (cacheado ? 2.2 : 1) + (afro ? .0016 * (1 + Math.cos(t * 14 + fase)) : 0);
      pts.push(v(o.ponto(u, a, ergue)));
    }
    fio(pts, largura * (o.curto ? .8 : 1) * (borda ? .7 : 1), corDoFio(i), ruido(i + 9.9));
  }

  // Contorno (só cabelo curto solto): costeletas na frente da orelha e nuca rareando, rentes à pele.
  if (!solto && !preso && !["careca", "moicano", "afro"].includes(o.corte)) {
    const n = o.detalhe ? 4200 : 900;
    for (let i = 0; i < n; i++) {
      const s = 20000 + i, nuca = ruido(s) < .45, l = ruido(s + .7) < .5 ? -1 : 1;
      const ang = nuca ? Math.PI + (ruido(s + 1.3) - .5) * 1.9 : l * (1.18 + .22 * ruido(s + 1.3));
      const alcance = nuca ? .16 : o.corte === "undercut" || o.corte === "degrade" ? .12 : .3;
      const u0 = .96 + alcance * ruido(s + 2.1) ** 1.6;
      if (ruido(s + 3.7) < (u0 - .96) / alcance * .55) continue; // mais ralo na ponta
      const pts: T.Vector3[] = [];
      for (let j = 0; j <= 3; j++) { const t = j / 3; pts.push(v(o.ponto(u0 + .05 * t, ang + .02 * t * l, .0002 + .0004 * Math.sin(Math.PI * t)))); }
      fio(pts, largura * .6, corDoFio(s), ruido(s + 4.4));
    }
  }

  // 2) Cabelo preso (rabo, coques, tranças, dreads, maria-chiquinha): cada fio nasce no couro, é puxado rente à
  // cabeça até o ponto onde a mecha começa e segue por ela; perto da raiz da mecha os fios se juntam (amarração).
  if (preso) {
    const guias = o.guias.filter(g => g.pontos.length >= 2).map(g => ({ g, curva: new T.CatmullRomCurve3([...g.pontos]), u: 0, a: 0 }));
    // Ponto do couro mais perto de onde cada mecha começa (busca em grade).
    for (const x of guias) {
      let melhor = Infinity;
      for (let i = 0; i <= 24; i++) for (let j = 0; j < 72; j++) {
        const u = i / 24, a = j / 72 * Math.PI * 2 - Math.PI, d = v(o.ponto(u, a, 0)).distanceTo(x.g.pontos[0]);
        if (d < melhor) { melhor = d; x.u = u; x.a = a; }
      }
    }
    const n = o.detalhe ? 7000 : 1500, cima = new T.Vector3(0, 1, 0), lateral = new T.Vector3(), normal = new T.Vector3(), raiz = new T.Vector3();
    for (let i = 0; i < n; i++) {
      const s = 40000 + i, u0 = Math.sqrt(ruido(s)) * .97, ang = (ruido(s + 1.1) - .5) * Math.PI * 2;
      raiz.fromArray(o.ponto(u0, ang, 0));
      // Mecha de destino: a mais próxima da raiz, com sorteio entre as vizinhas (tranças e dreads ficam cheias).
      const ordem = guias.map((x, k) => [x.g.pontos[0].distanceTo(raiz) * (1 + .5 * ruido(s * 3 + k)), k]).sort((p, q) => p[0] - q[0]);
      const x = guias[ordem[Math.min(ordem.length - 1, Math.floor(ruido(s + 2.2) * Math.min(3, ordem.length)))][1]];
      let da = x.a - ang; da -= Math.round(da / (Math.PI * 2)) * Math.PI * 2;
      const pts: T.Vector3[] = [];
      for (let j = 0; j <= 8; j++) {
        const t = j / 8, e = t * t * (3 - 2 * t);
        pts.push(v(o.ponto(u0 + (x.u - u0) * e, ang + da * e, .0005 + .0012 * Math.sin(Math.PI * t))));
      }
      const r = x.g.raio * 1.5 * Math.sqrt(ruido(s + .3)), phi = ruido(s + 1.7) * 6.28, fim = .84 + .18 * ruido(s + 2.9);
      for (let j = 1; j <= 14; j++) {
        const t = j / 14 * Math.min(1, fim), p = x.curva.getPoint(t);
        x.curva.getTangent(t, t0);
        lateral.crossVectors(t0, Math.abs(t0.y) > .95 ? new T.Vector3(1, 0, 0) : cima).normalize();
        normal.crossVectors(lateral, t0).normalize();
        const junta = .45 + .55 * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - .45 * t), giro = phi + (x.g.torcao ?? 0) * .02 * t;
        p.addScaledVector(lateral, Math.cos(giro) * r * junta + .0011 * t * Math.sin(j * 1.9 + s))
          .addScaledVector(normal, Math.sin(giro) * r * junta * (x.g.achatamento ?? 1));
        pts.push(p);
      }
      fio(pts, largura * .85, corDoFio(s), ruido(s + 7.7), j => j <= 8 ? 0 : ((j - 8) / 14) ** 1.2);
    }
  }

  /**
   * Fio inteiro: raiz em qualquer ponto do couro, desce rente ao casco até a linha do cabelo (abrindo a risca no meio,
   * ou caindo na testa quando há franja) e dali pende com a gravidade, afastado da cabeça e das orelhas.
   * Fios vizinhos formam mechas: ondulam juntos e se juntam na ponta; o comprimento varia (pontas desfiadas).
   */
  function cabeloSolto(c: { comp: number; franja: number; onda: number; cacho: number }) {
    // Mapa do couro: raio do casco em cada direção a partir do centro da cabeça (θ a partir do alto, φ em volta).
    const NT = 36, NF = 72, R = new Float32Array(NT * NF), centro = v(o.centro ?? [0, 0, 0]);
    if (!o.centro) { let n = 0; for (let i = 0; i <= 10; i++) for (let j = 0; j < 24; j++) { centro.add(v(o.ponto(i / 10, j / 24 * 6.28))); n++; } centro.multiplyScalar(1 / n); }
    const rel = new T.Vector3();
    const bin = (q: T.Vector3) => { const r = q.length(), th = Math.acos(T.MathUtils.clamp(q.y / r, -1, 1)), f = Math.atan2(q.x, q.z); return [th / Math.PI * NT, (f / (Math.PI * 2) + .5) * NF, r]; };
    for (let i = 0; i <= 60; i++) for (let j = 0; j < 180; j++) {
      const [bt, bf, r] = bin(rel.fromArray(o.ponto(i / 60, j / 180 * Math.PI * 2)).sub(centro));
      const k = Math.min(NT - 1, Math.floor(bt)) * NF + (Math.floor(bf) % NF);
      R[k] = Math.max(R[k], r);
    }
    let thMax = 0;
    for (let a = 0; a < NT; a++) for (let b = 0; b < NF; b++) if (R[a * NF + b]) thMax = Math.max(thMax, a);
    for (let passo = 0; passo < 6; passo++) for (let a = 0; a < NT; a++) for (let b = 0; b < NF; b++) {
      const k = a * NF + b; if (R[k]) continue;
      let s2 = 0, n = 0;
      for (const [da, db] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const aa = a + da; if (aa < 0 || aa >= NT) continue; const r = R[aa * NF + (b + db + NF) % NF]; if (r) { s2 += r; n++; } }
      if (n && a <= thMax + 1) R[k] = s2 / n;
    }
    const raioEm = (q: T.Vector3) => {
      const [bt, bf] = bin(q), a = Math.floor(bt - .5), b = Math.floor(bf - .5), ta = bt - .5 - a, tb = bf - .5 - b;
      const g = (x: number, y: number) => R[T.MathUtils.clamp(x, 0, NT - 1) * NF + ((y % NF) + NF) % NF];
      const r00 = g(a, b), r01 = g(a, b + 1), r10 = g(a + 1, b), r11 = g(a + 1, b + 1);
      if (!r00 || !r01 || !r10 || !r11) return 0;
      return (r00 * (1 - tb) + r01 * tb) * (1 - ta) + (r10 * (1 - tb) + r11 * tb) * ta;
    };
    const larguraCabeca = Math.max(...Array.from({ length: 24 }, (_, j) => Math.abs(o.ponto(.75, j / 24 * 6.28)[0] - centro.x)));
    const n = o.detalhe ? 9000 : 5200, baixo = new T.Vector3(0, -1, 0), passos = 22;
    const fiosSoltos: { pts: T.Vector3[]; s: number; mecha: number; comp: number }[] = [];
    for (let i = 0; i < n; i++) {
      const s = 30000 + i, u0 = Math.sqrt(ruido(s)) * .96, ang = (ruido(s + 1.1) - .5) * Math.PI * 2;
      const franja = c.franja > 0 && Math.abs(ang) < .8 && u0 > .45;
      const raiz = v(o.ponto(u0, ang, 0));
      // Na frente o couro do penteado desce até a testa; fio só nasce acima da linha do cabelo (rosto livre).
      if (!franja && raiz.z - centro.z > .015 && raiz.y < centro.y + .03 + .02 * Math.max(0, 1 - Math.abs(raiz.x - centro.x) / .05)) continue;
      const camada = .0006 + .0045 * ruido(s + 5.2) ** 1.6;
      const comp = franja ? c.franja * (.9 + .2 * ruido(s + 3.1)) + (1 - u0) * .018 : c.comp * (.88 + .24 * ruido(s + 3.1)) + (1 - u0) * .17;
      const passo = comp / passos, pts = [raiz.clone()], p = raiz.clone();
      // Penteado: a partir da risca, para o lado e para trás; na frente nunca para o rosto (a não ser a franja).
      rel.subVectors(raiz, centro).setY(0).normalize();
      if (rel.z > 0 && !franja) rel.set(Math.sign(raiz.x - centro.x || 1) * (Math.abs(rel.x) + rel.z), 0, -.25 * rel.z).normalize();
      const dir = rel.clone().multiplyScalar(franja ? .3 : .7).addScaledVector(baixo, .5).normalize();
      if (franja) dir.add(new T.Vector3(0, 0, .6)).normalize();
      let encosta = true;
      const lado = raiz.z - centro.z > .02 + .04 * ruido(s + 8.8) ? 1 : -1;
      for (let j = 1; j <= passos; j++) {
        // Encostado na cabeça o fio segue o penteado; solto no ar, a gravidade manda e ele para de abrir para os lados.
        if (!encosta) { dir.x *= .55; dir.z *= .55; }
        dir.addScaledVector(baixo, encosta ? .16 : .4);
        // Risca: o que nasce na frente segue penteado para o lado até passar da têmpora (o rosto fica livre).
        if (encosta && !franja && p.z - centro.z > -.02 && Math.abs(p.x - centro.x) < larguraCabeca * .95) dir.x += Math.sign(p.x - centro.x || 1) * .18;
        // Abaixo da cabeça o peso do cabelo o puxa de leve para o pescoço (a cortina afina em vez de abrir em sino).
        if (centro.y - p.y > .06) { rel.subVectors(p, centro).setY(0).normalize(); dir.addScaledVector(rel, -.05); }
        dir.normalize();
        p.addScaledVector(dir, passo);
        rel.subVectors(p, centro);
        const r = raioEm(rel), alvo = r ? r + camada * Math.min(1, j / 3) : 0;
        encosta = !!alvo && rel.length() < alvo + .004;
        if (alvo && rel.length() < alvo) {
          rel.setLength(alvo); p.copy(centro).add(rel);
          const nn = rel.clone().normalize(), d = dir.dot(nn); if (d < 0) dir.addScaledVector(nn, -d).normalize();
        }
        // Pescoço e rosto: o cabelo cai por fora (o resto do corpo é tratado depois, contra a pele de verdade).
        const dy = centro.y - p.y;
        if (dy > 0) {
          const rx = p.x - centro.x, rz = p.z - (centro.z - .012), rr = Math.hypot(rx, rz), pesc = larguraCabeca * .62 + camada;
          if (rr < pesc) { p.x = centro.x + rx / (rr || 1) * pesc; p.z = centro.z - .012 + rz / (rr || 1) * pesc; }
        }
        if (!franja && dy > -.01 && p.z - centro.z > .01 && Math.abs(p.x - centro.x) < larguraCabeca * .93 + camada) p.x = centro.x + Math.sign(p.x - centro.x || 1) * (larguraCabeca * .93 + camada);
        // Ombros, costas e peito: o fio pousa e escorrega por cima (segue para baixo rente ao corpo, sem atravessar).
        const empurrao = o.colisao?.(p);
        if (empurrao) {
          const d = dir.dot(empurrao); if (d < 0) dir.addScaledVector(empurrao, -d);
          // Em cima do ombro o fio não escorrega para o lado: cai para as costas (ou para a frente, se nasceu na frente).
          if (empurrao.y > .45) dir.z += lado * .5;
          dir.normalize(); encosta = true;
        }
        pts.push(p.clone());
      }
      const mecha = Math.floor((ang / (Math.PI * 2) + .5) * 44) + 44 * Math.floor(u0 * 2.99);
      fiosSoltos.push({ pts, s, mecha, comp });
    }
    // Mechas: fios vizinhos se juntam na metade solta (média por mecha), ondulam juntos e as pontas desfiam.
    const somas = new Map<number, { p: T.Vector3[]; n: number }>();
    for (const f of fiosSoltos) {
      let m = somas.get(f.mecha); if (!m) { m = { p: f.pts.map(() => new T.Vector3()), n: 0 }; somas.set(f.mecha, m); }
      f.pts.forEach((q, j) => m!.p[j].add(q)); m.n++;
    }
    const roda = new T.Vector3();
    for (const f of fiosSoltos) {
      const m = somas.get(f.mecha)!, fase = ruido(f.mecha + 77) * 6.28, junta = .45 + .3 * ruido(f.s + 6.6);
      f.pts.forEach((q, j) => {
        const t = j / passos, alvo = m.p[j].clone().multiplyScalar(1 / m.n);
        q.lerp(alvo, junta * T.MathUtils.smoothstep(t, .4, 1));
        rel.subVectors(q, centro).setY(0).normalize(); roda.set(-rel.z, 0, rel.x);
        const d = f.comp * t, k = T.MathUtils.smoothstep(t, .3, .7);
        q.addScaledVector(roda, c.onda * Math.sin(d * 42 + fase) * k + .0006 * Math.sin(j * 2.3 + f.s) * t);
        if (c.cacho) { const g = d / .035 * 6.28 + fase, kc = c.cacho * k; q.addScaledVector(rel, Math.cos(g) * kc).addScaledVector(roda, Math.sin(g) * kc); }
      });
      // Juntar em mechas e ondular pode devolver um ponto para dentro do ombro: confere de novo, da raiz à ponta.
      if (o.colisao) for (let j = 1; j < f.pts.length; j++) o.colisao(f.pts[j]);
      fio(f.pts, largura * .8, corDoFio(f.s), ruido(f.s + 4.4), j => ((j / passos) ** 1.4) * T.MathUtils.smoothstep(j / passos, .2, .5));
    }
  }

  const geometria = new T.BufferGeometry();
  geometria.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometria.setAttribute("tangente", new T.Float32BufferAttribute(tan, 3));
  geometria.setAttribute("lado", new T.Float32BufferAttribute(lado, 1));
  geometria.setAttribute("largura", new T.Float32BufferAttribute(larg, 1));
  geometria.setAttribute("ao", new T.Float32BufferAttribute(vv, 1));
  geometria.setAttribute("corFio", new T.Float32BufferAttribute(cor, 3));
  geometria.setAttribute("semente", new T.Float32BufferAttribute(semente, 1));
  geometria.setAttribute("solto", new T.Float32BufferAttribute(balanco, 1));
  geometria.setIndex(idx);
  geometria.computeBoundingSphere();
  const material = materialCabelo();
  // Física: o cabelo solto atrasa em relação ao giro da cabeça (mola amortecida) e uma brisa leve mexe as mechas.
  let atraso = 0, velocidade = 0;
  const atualizar = (dt: number, aceleracaoGiro: number, intensidade = 1) => {
    const h = Math.min(.05, Math.max(0, dt));
    velocidade += (-38 * atraso - 4.2 * velocidade - aceleracaoGiro) * h;
    atraso = T.MathUtils.clamp(atraso + velocidade * h, -.6, .6);
    material.uniforms.atraso.value = atraso;
    material.uniforms.tempo.value += h;
    material.uniforms.intensidade.value = intensidade;
  };
  return { geometria, material, atualizar };
}

/** Kajiya-Kay com dois brilhos (branco perto da raiz, colorido e cintilante mais à ponta), luzes da cena do three. */
export function materialCabelo() {
  return new T.ShaderMaterial({
    lights: true,
    side: T.DoubleSide,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.lights, { tempo: { value: 0 }, atraso: { value: 0 }, intensidade: { value: 1 } }]),
    vertexShader: `
      attribute vec3 tangente; attribute float lado; attribute float largura; attribute float ao; attribute vec3 corFio; attribute float semente; attribute float solto;
      uniform float tempo; uniform float atraso; uniform float intensidade;
      varying vec3 vT; varying vec3 vPos; varying float vV; varying vec3 vCor; varying float vSemente;
      void main(){
        // Atraso do giro: a parte solta gira menos que a cabeça em torno do eixo vertical do crânio.
        vec2 r = position.xz - vec2(0.0,.004);
        float g = atraso * solto, cs = cos(g), sn = sin(g);
        vec3 p = vec3(r.x*cs - r.y*sn, position.y, r.x*sn + r.y*cs + .004);
        // Brisa: as mechas vizinhas se movem juntas (fase pela direção em volta da cabeça) e cada fio treme um pouco.
        float fase = atan(position.x, position.z - .004) * 3.0, brisa = solto * intensidade;
        p.x += (sin(tempo*1.6 + fase)*.0032 + sin(tempo*4.3 + semente*40.0)*.0006) * brisa;
        p.z += (cos(tempo*1.2 + fase*1.3)*.0024) * brisa;
        p.y += sin(tempo*1.6 + fase)*.0012 * brisa * solto;
        vec3 tg = vec3(tangente.x*cs - tangente.z*sn, tangente.y, tangente.x*sn + tangente.z*cs);
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        vec3 t = normalize((modelViewMatrix * vec4(tg,0.0)).xyz);
        vec3 olhar = normalize(-mv.xyz);
        vec3 abre = normalize(cross(t, olhar) + 1e-5);
        // Nunca mais fino que ~1 pixel: fio sumindo e voltando cintila.
        float w = max(largura, -mv.z * .00045 * (1.0 - smoothstep(.5, 1.0, ao) * .97));
        mv.xyz += abre * w * lado;
        vT = t; vPos = mv.xyz; vV = ao; vCor = corFio; vSemente = semente;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      #include <common>
      #include <lights_pars_begin>
      varying vec3 vT; varying vec3 vPos; varying float vV; varying vec3 vCor; varying float vSemente;
      float kk(vec3 t, vec3 h, float e){ float th = dot(t,h); return pow(sqrt(max(0.0,1.0-th*th)), e); }
      void main(){
        vec3 T0 = normalize(vT), V = normalize(-vPos);
        vec3 N = normalize(V - T0*dot(V,T0));
        float raiz = mix(.38, 1.0, smoothstep(0.0, .45, vV));
        vec3 base = vCor * mix(.72, 1.0, smoothstep(0.0, .3, vV));
        vec3 cor = base * ambientLightColor * RECIPROCAL_PI * raiz;
        #if NUM_HEMI_LIGHTS > 0
        for(int i=0;i<NUM_HEMI_LIGHTS;i++){
          float w = .5 + .5*dot(N, hemisphereLights[i].direction);
          cor += base * mix(hemisphereLights[i].groundColor, hemisphereLights[i].skyColor, w) * RECIPROCAL_PI * raiz;
        }
        #endif
        #if NUM_DIR_LIGHTS > 0
        float brilho = .55 + .9 * fract(sin(vSemente*91.7 + floor(vV*9.0)*13.1)*4375.5);
        for(int i=0;i<NUM_DIR_LIGHTS;i++){
          vec3 L = directionalLights[i].direction;
          float tl = dot(T0, L);
          float difuso = mix(.3, 1.0, sqrt(max(0.0, 1.0 - tl*tl))) * (.55 + .45*max(0.0, dot(N, L)));
          vec3 H = normalize(L + V);
          float s1 = kk(normalize(T0 + N*.12), H, 90.0);
          float s2 = kk(normalize(T0 - N*.1), H, 22.0) * brilho;
          vec3 luz = directionalLights[i].color * RECIPROCAL_PI * raiz;
          cor += luz * (base*difuso + vec3(.075)*s1 + base*.38*s2);
        }
        #endif
        gl_FragColor = vec4(cor, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** Fios soltos fora de um penteado (barba, pelos): mesmas fitas e o mesmo shader do cabelo, sem balanço. */
export function geometriaFios(fios: readonly { pts: T.Vector3[]; largura: number; cor: T.Color }[]) {
  const pos: number[] = [], tan: number[] = [], lado: number[] = [], larg: number[] = [], vv: number[] = [], cor: number[] = [], semente: number[] = [], balanco: number[] = [], idx: number[] = [];
  const t0 = new T.Vector3();
  fios.forEach((f, s) => {
    const base = pos.length / 3, n = f.pts.length;
    f.pts.forEach((p, j) => {
      t0.subVectors(f.pts[Math.min(n - 1, j + 1)], f.pts[Math.max(0, j - 1)]).normalize();
      const t = j / (n - 1), w = f.largura * (1 - T.MathUtils.smoothstep(t, .55, 1) * .92);
      for (const l of [-1, 1]) { pos.push(p.x, p.y, p.z); tan.push(t0.x, t0.y, t0.z); lado.push(l); larg.push(w); vv.push(t); cor.push(f.cor.r, f.cor.g, f.cor.b); semente.push(ruido(s + .37)); balanco.push(0); }
      if (j < n - 1) { const k = base + j * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    });
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("tangente", new T.Float32BufferAttribute(tan, 3));
  g.setAttribute("lado", new T.Float32BufferAttribute(lado, 1));
  g.setAttribute("largura", new T.Float32BufferAttribute(larg, 1));
  g.setAttribute("ao", new T.Float32BufferAttribute(vv, 1));
  g.setAttribute("corFio", new T.Float32BufferAttribute(cor, 3));
  g.setAttribute("semente", new T.Float32BufferAttribute(semente, 1));
  g.setAttribute("solto", new T.Float32BufferAttribute(balanco, 1));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}
