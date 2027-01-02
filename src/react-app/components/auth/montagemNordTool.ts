type Vetor = [number, number, number];
type Face = { pontos: Vetor[]; profundidade: number; cor: string; linha: string; alpha: number };
type Material = "liga" | "vidro" | "ouro" | "luz" | "base";
type Peca = { p: Vetor; d: Vetor; tipo: Material; atraso: number; semente: number };
type Amostra = { x: number; y: number };
const CORES: Record<Material, [string, string, string, string]> = {
  liga: ["#8aa5bc", "#374e63", "#d5e1ea", "#cce3f58c"],
  vidro: ["#274b68", "#182e46", "#75aec2", "#53bad264"],
  ouro: ["#bd753d", "#633d2a", "#ffcd84", "#ffd18ca2"],
  luz: ["#82ecff", "#278cb1", "#d2f8ff", "#adf5ffd2"],
  base: ["#3e5367", "#243348", "#7d94a5", "#a4c1d16a"],
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const suave = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const TEMPO_MONTAGEM = 2780;
export const TEMPO_SOLTURA = 210;
const TEMPO_MONTAR = 640;
const TEMPO_ENCAIXE = 2070;

function estruturarTorre() {
  const pecas: Peca[] = [];
  const inserir = (p: Vetor, d: Vetor, tipo: Material, atraso: number) => {
    pecas.push({ p, d, tipo, atraso, semente: ((pecas.length * 73 + 19) % 101) / 101 });
  };
  // Fundação e pilares na base, depois lajes, esquadrias, módulos de vidro e cobertura.
  inserir([0, .02, 0], [4.1, .24, 2.85], "base", 0);
  inserir([0, .18, 0], [3.82, .09, 2.61], "ouro", .03);
  inserir([0, .37, 0], [3.55, .32, 2.45], "base", .11);
  for (const x of [-1.55, -.85, .85, 1.55]) {
    inserir([x, .70, 1.12], [.17, .72, .18], "liga", .16);
    inserir([x * 1.06, .66, 1.22], [.044, .52, .03], "luz", .32);
  }
  for (const x of [-.99, -.60, -.2, .2, .60, .99]) {
    inserir([x, .68, .93], [.365, .51, .08], x === -.2 || x === .2 ? "luz" : "vidro", .30);
  }
  for (let nivel = 0; nivel < 7; nivel++) {
    const y = 1.04 + nivel * .49, w = nivel < 4 ? 3.04 : nivel < 6 ? 2.53 : 1.86;
    const prof = nivel < 4 ? 2.18 : nivel < 6 ? 1.87 : 1.53;
    const tx = nivel < 4 ? 0 : .14;
    const passo = .22 + nivel * .066;
    inserir([tx, y, 0], [w + .23, .095, prof + .24], nivel === 3 || nivel === 6 ? "ouro" : "liga", passo);
    const col = nivel < 4 ? 7 : nivel < 6 ? 6 : 4;
    for (let j = 0; j < col; j++) {
      const x = tx + ((j + .5) / col - .5) * w;
      inserir([x, y + .243, prof / 2], [w / col - .032, .366, .15], (j + nivel * 3) % 9 === 0 ? "luz" : "vidro", passo + .08 + j * .009);
      inserir([x, y + .385, prof / 2 + .09], [w / col - .09, .035, .03], j === 0 || j === col - 1 ? "ouro" : "liga", passo + .17);
    }
    for (let j = 0; j < 4; j++) {
      const z = ((j + .5) / 4 - .5) * prof;
      inserir([tx + w / 2, y + .243, z], [.15, .366, prof / 4 - .043], j === 0 && nivel % 2 === 0 ? "luz" : "vidro", passo + .10);
    }
    for (const x of [-1, 1]) {
      inserir([tx + x * w / 2, y + .237, prof / 2], [.115, .405, .20], "liga", passo + .025);
    }
  }
  inserir([.14, 4.47, 0], [2.05, .125, 1.68], "liga", .76);
  inserir([.14, 4.57, 0], [1.47, .073, 1.16], "ouro", .79);
  inserir([.14, 4.75, 0], [.95, .29, .78], "vidro", .82);
  inserir([.14, 4.92, 0], [1.11, .078, .91], "liga", .88);
  inserir([.14, 5.12, 0], [.061, .39, .061], "liga", .92);
  inserir([.14, 5.34, 0], [.119, .064, .119], "luz", .99);
  return pecas;
}

function amostrarLetras(logo: HTMLElement, cx: number, cy: number, largura: number): Amostra[] {
  const medida = logo.getBoundingClientRect();
  const amostra = document.createElement("canvas");
  amostra.width = 440;
  amostra.height = 120;
  const tinta = amostra.getContext("2d", { willReadFrequently: true });
  if (!tinta) return [];
  const fator = 380 / medida.width;
  tinta.textBaseline = "alphabetic";
  tinta.fillStyle = "#fff";
  for (const letra of logo.querySelectorAll<HTMLElement>("[data-letra]")) {
    const c = getComputedStyle(letra);
    tinta.font = [c.fontWeight, (parseFloat(c.fontSize) * fator) + "px", c.fontFamily].join(" ");
    tinta.fillText(letra.dataset.letra ?? "", 30 + (letra.getBoundingClientRect().left - medida.left) * fator, 89);
  }
  const pixels = tinta.getImageData(0, 0, 440, 120).data;
  let cima = 120, baixo = 0;
  const pontos: Amostra[] = [];
  for (let y = 0; y < 120; y += 4) for (let x = 0; x < 440; x += 5) {
    if (pixels[(y * 440 + x) * 4 + 3] < 145) continue;
    pontos.push({ x, y });
    cima = Math.min(cima, y); baixo = Math.max(baixo, y);
  }
  return pontos.map(p => ({ x: cx + (p.x - 220) * largura / 380, y: cy + (p.y - (baixo + cima) / 2) * largura / 380 }));
}

type Projecao = (p: Vetor) => Vetor;

function prepararPlaca(logo: HTMLElement, canvas: HTMLCanvasElement) {
  const origem = logo.getBoundingClientRect();
  const campo = canvas.getBoundingClientRect();
  const letras = [...logo.querySelectorAll<HTMLElement>("[data-letra]")].map((el, i) => {
    const r = el.getBoundingClientRect();
    return { letra: el.dataset.letra ?? "", x: r.left - origem.left, largura: r.width, azul: i >= 4 };
  });
  const fonte = getComputedStyle(logo);
  const face = document.createElement("canvas");
  const escala = 3;
  const altura = Math.max(1, origem.height);
  const largura = Math.max(1, origem.width);
  face.width = Math.ceil(largura * escala);
  face.height = Math.ceil(altura * escala);
  const tinta = face.getContext("2d");
  if (tinta) {
    tinta.scale(escala, escala);
    tinta.font = fonte.fontWeight + " " + fonte.fontSize + " " + fonte.fontFamily;
    tinta.textBaseline = "alphabetic";
    const dimensao = tinta.measureText("NordTool");
    const topo = dimensao.actualBoundingBoxAscent;
    const fundo = dimensao.actualBoundingBoxDescent;
    const linha = (altura + topo - fundo) / 2;
    letras.forEach(l => {
      tinta.fillStyle = l.azul ? "#67bcff" : "#eaf2fc";
      tinta.fillText(l.letra, l.x, linha, l.largura + 1);
    });
  }
  return { face, largura, altura, x: origem.left - campo.left, y: origem.top - campo.top };
}

function desenharPlaca(
  ctx: CanvasRenderingContext2D,
  placa: ReturnType<typeof prepararPlaca>,
  proj: Projecao,
  tempo: number,
) {
  const p = clamp((tempo - TEMPO_SOLTURA) / (TEMPO_ENCAIXE - TEMPO_SOLTURA));
  const alinhar = suave(p / .94);
  const impacto = clamp((p - .91) / .09);
  const queda = p ** 1.62;
  const volta = Math.sin(impacto * Math.PI) * .021;
  // O destino é o letreiro 3D acima da porta; acompanha a perspectiva da câmera.
  const a = proj([-1.02, 1.16, 1.36]);
  const b = proj([1.02, 1.16, 1.36]);
  const c = proj([-1.02, .81, 1.36]);
  const escala = 1 + Math.sin(Math.PI * p) * .38;
  const centro = placa.x + placa.largura / 2;
  const lado = placa.largura * escala / 2;
  const torcao = Math.sin(Math.PI * p) * placa.largura * .09;
  const gravidade = queda + volta;
  const x0 = lerp(centro - lado, a[0], alinhar);
  const y0 = lerp(placa.y - torcao, a[1], gravidade);
  const x1 = lerp(centro + lado, b[0], alinhar);
  const y1 = lerp(placa.y + torcao, b[1], gravidade);
  const x2 = lerp(centro - lado, c[0], alinhar);
  const y2 = lerp(placa.y + placa.altura * escala - torcao, c[1], gravidade);

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.transform(x1 - x0, y1 - y0, x2 - x0, y2 - y0, x0, y0);
  const acabamento = suave((p - .29) / .45);
  if (acabamento > 0) {
    ctx.globalAlpha = acabamento;
    ctx.fillStyle = "#101c2c";
    ctx.fillRect(-.016, .12, 1.032, .95);
    const metal = ctx.createLinearGradient(0, 0, 0, 1);
    metal.addColorStop(0, "#bedbe8"); metal.addColorStop(.115, "#57788e"); metal.addColorStop(.18, "#183548");
    metal.addColorStop(.82, "#172b3d"); metal.addColorStop(.91, "#456980"); metal.addColorStop(1, "#96b8c9");
    ctx.fillStyle = metal;
    ctx.fillRect(0, 0, 1, 1);
    ctx.fillStyle = "#0e2336";
    ctx.fillRect(.026, .21, .948, .61);
    ctx.fillStyle = "#95dcee";
    ctx.fillRect(.055, .88, .89, .025);
    for (const x of [.042, .958]) {
      for (const y of [.19, .81]) {
        ctx.fillStyle = "#bed1d9";
        ctx.beginPath();
        ctx.ellipse(x, y, .011, .052, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const contato = clamp((tempo - TEMPO_ENCAIXE + 28) / 155);
    if (contato > 0 && contato < 1) {
      ctx.globalAlpha = Math.sin(contato * Math.PI) * .8;
      ctx.fillStyle = "#a6f5ff";
      ctx.fillRect(-.01, .82, 1.02, .10);
    }
  }
  ctx.globalAlpha = 1;
  const borda = acabamento * .13;
  ctx.drawImage(placa.face, borda, acabamento * .04, 1 - 2 * borda, 1 - acabamento * .07);
  ctx.restore();
}

/** Canvas leve e transparente: as coordenadas 3D só se projetam sobre o canteiro já aberto. */
export function prepararMontagem(canvas: HTMLCanvasElement, logo: HTMLElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const pecas = estruturarTorre();
  let w = 0, h = 0, dpr = 1;
  let amostras: Amostra[] = [];
  let placa = prepararPlaca(logo, canvas);
  function medir() {
    const r = canvas.getBoundingClientRect();
    const novoW = Math.round(r.width), novoH = Math.round(r.height);
    if (!novoW || !novoH || (w === novoW && h === novoH)) return;
    w = novoW; h = novoH; dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const largura = Math.min(w * .71, h * .83);
    placa = prepararPlaca(logo, canvas);
    amostras = amostrarLetras(logo, w / 2, h * .40, largura);
  }
  medir();
  return (tempo: number) => {
    medir();
    const t = Math.max(0, tempo - TEMPO_MONTAR);
    const montagem = suave(t / 1420);
    const viagem = suave((tempo - 2290) / 490);
    const unidade = Math.min(w * .123, h * .128);
    const zoom = lerp(1, 4.8, viagem);
    const px = unidade * zoom, ang = .34 + montagem * .36 - viagem * .49;
    const cos = Math.cos(ang), sen = Math.sin(ang);
    const cx = w * .50 + viagem * unidade * .8;
    const cy = h * .49 - viagem * unidade * 4.9;
    const proj = ([x, y, z]: Vetor): Vetor => {
      const d = x * sen + z * cos;
      const fo = 1 + d * .045;
      return [cx + (x * cos - z * sen) * px * fo, cy + (2.6 - y + d * .25) * px * fo, d];
    };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (tempo < TEMPO_SOLTURA) return;
    if (tempo < TEMPO_MONTAR - 45) {
      desenharPlaca(ctx, placa, proj, tempo);
      if (import.meta.env.DEV) canvas.dataset.placa = "caindo";
      return;
    }
    const alpha = suave((t + 45) / 115);
    const [gx, gy] = proj([0, -.11, 0]);
    const halo = ctx.createRadialGradient(gx, gy, 1, gx, gy, unidade * 2.9 * zoom);
    halo.addColorStop(0, "#45c5ff61"); halo.addColorStop(.41, "#146f9b3d"); halo.addColorStop(1, "#07182e00");
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(gx, gy); ctx.scale(1, .27); ctx.translate(-gx, -gy);
    ctx.fillStyle = halo;
    ctx.fillRect(gx - unidade * zoom * 3, gy - unidade * zoom * 3, unidade * zoom * 6, unidade * zoom * 6);
    const anel = suave((t - 70) / 380);
    ctx.globalAlpha = alpha * (1 - viagem) * .75;
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#67deff";
    ctx.beginPath();
    ctx.ellipse(gx, gy, Math.max(1, unidade * anel * 2.6), Math.max(1, unidade * anel * 2.6), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const faces: Face[] = [];
    pecas.forEach((p, i) => {
      const a = amostras[(i * 97 + 53) % amostras.length] ?? { x: w / 2, y: h * .48 };
      const fase = suave((t - 58 - p.atraso * 910) / (490 - p.semente * 130));
      const coleta = suave(t / 185);
      const voo = Math.sin(Math.PI * fase);
      const abre = Math.sin(Math.PI * coleta) * (1 - fase);
      const [fx, fy] = proj(p.p);
      const mx = lerp(a.x, fx, fase) - fx + (p.semente - .48) * unidade * (voo * 3.0 + abre * 1.7);
      const my = lerp(a.y, fy, fase) - fy - unidade * (voo * (1.45 + p.semente * 1.35) + abre * .48);
      const [x,y,z] = p.p;
      const [dx,dy,dz] = p.d;
      const xs = lerp(.081, dx, fase) / 2, ys = lerp(.046, dy, fase) / 2, zs = lerp(.071, dz, fase) / 2;
      const pontos: Vetor[] = [
        [x-xs,y-ys,z-zs], [x+xs,y-ys,z-zs], [x+xs,y+ys,z-zs], [x-xs,y+ys,z-zs],
        [x-xs,y-ys,z+zs], [x+xs,y-ys,z+zs], [x+xs,y+ys,z+zs], [x-xs,y+ys,z+zs],
      ];
      const cores = CORES[p.tipo];
      const visibilidade = alpha * lerp(.54, 1, Math.max(coleta, fase));
      const orientadas = [[4,5,6,7], [1,2,6,5], [3,7,6,2]];
      for (let lado = 0; lado < 3; lado++) {
        const pontosFace = orientadas[lado].map(k => {
          const [x1,y1,d] = proj(pontos[k]); return [x1 + mx, y1 + my, d] as Vetor;
        });
        faces.push({ pontos: pontosFace, profundidade: pontosFace.reduce((n, v) => n + v[2] / 4, 0) - (1 - fase) * 3 + lado * .0001,
          cor: cores[lado], linha: cores[3], alpha: visibilidade });
      }
    });
    faces.sort((a, b) => a.profundidade - b.profundidade);
    ctx.lineWidth = Math.min(1.2, px / 57);
    for (const f of faces) {
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      f.pontos.forEach(([x,y], i) => i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y));
      ctx.closePath();
      ctx.fillStyle = f.cor; ctx.strokeStyle = f.linha;
      ctx.fill(); ctx.stroke();
    }
    desenharPlaca(ctx, placa, proj, tempo);
    if (import.meta.env.DEV) canvas.dataset.placa = tempo < TEMPO_ENCAIXE ? "caindo" : "encaixada";
    ctx.globalAlpha = 1;
    const apagao = suave((tempo - 2580) / 200);
    if (apagao) {
      ctx.fillStyle = "rgba(9,21,35," + apagao * .94 + ")";
      ctx.fillRect(0, 0, w, h);
    }
    if (import.meta.env.DEV) canvas.dataset.etapa = t < 260 ? "queda" : montagem < .98 ? "montagem" : viagem < .12 ? "torre" : "entrada";
  };
}
