// Preferências visuais do aparelho. Não tocam no cartucho, no save nem na sala.
export function lerAjustes(chave) {
  try {
    const x = JSON.parse(localStorage.getItem(chave) ?? "{}") ?? {};
    return {
      video: ["original", "amplo", "4:3", "16:9"].includes(x.video) ? x.video : "original",
      toque: typeof x.toque === "boolean" ? x.toque : true,
      volume: typeof x.volume === "number" && Number.isFinite(x.volume) ? Math.min(100, Math.max(0, x.volume)) : 100,
    };
  } catch { return { video: "original", toque: true, volume: 100 }; }
}

export function instalarAjustes({chave, tela, painel, botao, toque, soltar, volume}) {
  instalarBusca(painel);
  const cfg = lerAjustes(chave);
  const video = painel.querySelector("[data-video]");
  const controle = painel.querySelector("[data-toque]");
  const audio = painel.querySelector("[data-volume]");
  const salvar = () => {
    try { localStorage.setItem(chave, JSON.stringify(cfg)); } catch { /* funciona nesta sessão */ }
  };
  const exibir = () => {
    tela.dataset.video = cfg.video;
    toque.hidden = !cfg.toque;
    volume?.(cfg.volume / 100);
  };
  video.value = cfg.video;
  controle.checked = cfg.toque;
  if (audio) audio.value = String(cfg.volume);
  exibir();
  video.addEventListener("change", () => { cfg.video = video.value; exibir(); salvar(); });
  controle.addEventListener("change", () => { soltar(); cfg.toque = controle.checked; exibir(); salvar(); });
  audio?.addEventListener("input", () => { cfg.volume = Number(audio.value); exibir(); salvar(); });
  botao.addEventListener("click", () => {
    soltar();
    if (!painel.open) painel.showModal();
  });
  painel.addEventListener("close", () => botao.focus({ preventScroll: true }));
  return cfg;
}

function instalarBusca(painel) {
  const busca = painel.querySelector("[data-settings-search]");
  const vazio = painel.querySelector("[data-settings-empty]");
  const grupos = Array.from(painel.querySelectorAll("[data-settings-group]"));
  if (!busca || !vazio || !grupos.length) return;
  const filtrar = () => {
    let total = 0;
    for (const grupo of grupos) {
      grupo.hidden = !ajusteCorrespondeBusca(busca.value, (grupo.dataset.search ?? "") + " " + grupo.textContent);
      if (!grupo.hidden) total++;
    }
    vazio.hidden = total > 0;
  };
  busca.addEventListener("input", filtrar);
  busca.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); filtrar(); }
  });
  painel.addEventListener("close", () => { busca.value = ""; filtrar(); });
}

export function ajusteCorrespondeBusca(consulta, conteudo) {
  const normalizar = termo => termo.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR").trim();
  const texto = normalizar(conteudo);
  return normalizar(consulta).split(/\s+/).filter(Boolean).every(termo => texto.includes(termo));
}
