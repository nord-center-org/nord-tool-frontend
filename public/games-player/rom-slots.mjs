// Save slots for the isolated browser emulators. No network or cloud sync.
export const TOTAL_SLOTS_EMULADOR = 5;
const BANCO = "nord-games-slots-emulador";
const version = 1;
const requisicao = req => new Promise((ok, falha) => {
  req.onsuccess = () => ok(req.result);
  req.onerror = () => falha(req.error);
});
async function transacao(modo, acao) {
  const abrir = indexedDB.open(BANCO, version);
  abrir.onupgradeneeded = () => {
    abrir.result.createObjectStore("metadados");
    abrir.result.createObjectStore("estados");
  };
  const db = await new Promise((ok, falha) => {
    let bloqueado = false;
    abrir.onblocked = () => { bloqueado = true; falha(Error("Feche outras abas antigas do emulador e tente novamente.")); };
    abrir.onerror = () => falha(abrir.error);
    abrir.onsuccess = () => { if (bloqueado) abrir.result.close(); else ok(abrir.result); };
  });
  try {
    const tx = db.transaction(["metadados", "estados"], modo);
    const fim = new Promise((ok, falha) => {
      tx.oncomplete = ok;
      tx.onabort = () => falha(tx.error || Error("Não foi possível guardar este save."));
    });
    const [resultado] = await Promise.all([acao(tx), fim]);
    return resultado;
  } finally { db.close(); }
}
const slots = Array.from({length: TOTAL_SLOTS_EMULADOR}, (_, i) => i + 1);
function chave(escopo, n) {
  if (typeof escopo !== "string" || escopo.length < 5 || escopo.length > 250 || !slots.includes(n)) {
    throw RangeError("Slot ou jogo inválido.");
  }
  return [escopo, n];
}
export async function listarSlots(escopo) {
  return transacao("readonly", tx => Promise.all(slots.map(n =>
    requisicao(tx.objectStore("metadados").get(chave(escopo, n))).then(meta => meta ?? null))));
}
export async function gravarSlot(escopo, n, dados, detalhe, anterior = null) {
  const id = chave(escopo, n);
  const meta = {data: Date.now(), detalhe, revisao: (anterior?.revisao ?? 0) + 1};
  await transacao("readwrite", tx => new Promise((ok, falha) => {
    const loja = tx.objectStore("metadados"), r = loja.get(id);
    r.onerror = () => falha(r.error);
    r.onsuccess = () => {
      if (Boolean(r.result) !== Boolean(anterior) || (r.result?.revisao ?? 0) !== (anterior?.revisao ?? 0)) {
        falha(Error("Outra aba atualizou este slot. Confira a nova versão antes de salvar."));
        tx.abort();
        return;
      }
      loja.put(meta, id);
      tx.objectStore("estados").put(dados, id);
      ok();
    };
  }));
  return meta;
}
export async function lerSlot(escopo, n) {
  return transacao("readonly", tx => requisicao(tx.objectStore("estados").get(chave(escopo, n))));
}

export function montarSlotsEmulador({painel, escopo, capturar, carregar, podeSalvar, podeCarregar, ajuda,
  acaoSalvar = "Salvar", acaoCarregar = "Carregar"}) {
  const grupo = painel.querySelector("[data-rom-slots]");
  if (!grupo) return () => {};
  const doc = grupo.ownerDocument;
  const criar = (tag, texto = "") => {
    const no = doc.createElement(tag);
    no.textContent = texto;
    return no;
  };
  const texto = v => typeof v === "function" ? v() : v;
  const descricao = criar("p", texto(ajuda));
  const aviso = criar("p");
  aviso.setAttribute("role", "status");
  grupo.append(descricao);
  const controles = [];
  const lista = criar("div");
  lista.className = "rom-save-slots";
  for (const n of slots) {
    const linha = criar("div");
    linha.className = "rom-save-slot";
    const nome = criar("strong", "Slot " + n);
    const info = criar("small", "Vazio");
    const salvar = criar("button", texto(acaoSalvar));
    const abrir = criar("button", texto(acaoCarregar));
    salvar.type = abrir.type = "button";
    salvar.dataset.slotAction = "save";
    abrir.dataset.slotAction = "load";
    salvar.setAttribute("aria-label", texto(acaoSalvar) + " no slot " + n);
    abrir.setAttribute("aria-label", texto(acaoCarregar) + " do slot " + n);
    salvar.addEventListener("click", () => void operar(n, false));
    abrir.addEventListener("click", () => void operar(n, true));
    linha.append(nome, info, salvar, abrir);
    lista.append(linha);
    controles.push({info, salvar, abrir});
  }
  grupo.append(lista, aviso);
  let listaAtual = [], escopoAtual = null, ocupado = false, geracao = 0;
  function desenhar() {
    descricao.textContent = texto(ajuda);
    controles.forEach(({info, salvar, abrir}, i) => {
      salvar.textContent = texto(acaoSalvar);
      abrir.textContent = texto(acaoCarregar);
      salvar.setAttribute("aria-label", salvar.textContent + " no slot " + (i + 1));
      abrir.setAttribute("aria-label", abrir.textContent + " do slot " + (i + 1));
      const meta = listaAtual[i];
      info.textContent = !escopoAtual ? "Sem jogo ativo" : meta
        ? new Date(meta.data).toLocaleString("pt-BR") + (meta.detalhe ? " · " + meta.detalhe : "") : "Vazio";
      salvar.disabled = ocupado || !escopoAtual || !podeSalvar();
      abrir.disabled = ocupado || !escopoAtual || !podeCarregar() || !meta;
    });
  }
  async function atualizar() {
    const chaveAtual = escopo(), v = ++geracao;
    escopoAtual = null;
    listaAtual = []; desenhar();
    if (!chaveAtual) return;
    try {
      const l = await listarSlots(chaveAtual);
      if (v !== geracao || chaveAtual !== escopo()) return;
      escopoAtual = chaveAtual;
      listaAtual = l;
    } catch { aviso.textContent = "Os saves locais estão indisponíveis neste navegador."; }
    desenhar();
  }
  async function operar(n, abrindo) {
    const e = escopo();
    if (!e || e !== escopoAtual || ocupado || !(abrindo ? podeCarregar() : podeSalvar())) return;
    const anterior = listaAtual[n - 1];
    if (!abrindo && anterior && !window.confirm("Substituir o conteúdo do slot " + n + "?")) return;
    ocupado = true;
    desenhar();
    try {
      if (abrindo) {
        const dados = await lerSlot(e, n);
        if (dados === undefined || e !== escopo() || !podeCarregar()) throw Error("O save não pode ser carregado nesta sessão.");
        const mensagem = await carregar(dados, e, n);
        aviso.textContent = mensagem ?? "Slot " + n + " carregado.";
      } else {
        const {dados, detalhe} = await capturar();
        if (e !== escopo()) throw Error("O jogo ou a conta mudou. Nenhum save foi sobrescrito.");
        await gravarSlot(e, n, dados, detalhe, anterior);
        aviso.textContent = "Slot " + n + " guardado neste navegador.";
      }
    } catch (erro) {
      aviso.textContent = erro instanceof Error ? erro.message : "Não foi possível usar este slot.";
    } finally {
      ocupado = false;
      await atualizar();
    }
  }
  const observar = new MutationObserver(() => { if (painel.open) void atualizar(); });
  observar.observe(painel, {attributes: true, attributeFilter: ["open"]});
  void atualizar();
  return atualizar;
}
