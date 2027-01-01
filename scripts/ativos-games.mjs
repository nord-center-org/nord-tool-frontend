// SPEC-41 E005 / RN-01: validação pura. A descoberta independente dos arquivos
// e consumidores (source + build) chama esta função; o registro NÃO é a fonte
// da lista de mídias observadas nem da base revisada.
export const LIMITE_JOGO = 8_000_000;
export const LIMITE_ETAPA = 2_000_000;
const SHA = /^[0-9a-f]{64}$/;
const CAMPOS = ["tipo", "origem", "autoria", "direitos", "ferramenta", "fonte", "motivo", "fallback", "etapa", "carregamento", "testeFalha", "provaQualidade"];
const texto = v => typeof v === "string" && v.trim().length > 0 && !/^(-|n\/?a|pendente|desconhecid[oa]|não documentad[oa])$/i.test(v.trim());
const caminhoSeguro = p => typeof p === "string" && p.length > 0 && !/[\\:\x00-\x1f]/.test(p) && p.split("/").every(s => s && s !== "." && s !== "..");
const bytesValidos = n => Number.isSafeInteger(n) && n > 0;
const listaValida = (v, ids) => Array.isArray(v) && v.length > 0 && new Set(v).size === v.length && v.every(x => ids.has(x));
const camposFaltando = r => CAMPOS.filter(k => !texto(r[k]));
const registroComprovado = (r, ids) => r && caminhoSeguro(r.path) && bytesValidos(r.bytes) && SHA.test(r.sha256) && listaValida(r.consumidores, ids) && r.situacao === "comprovada" && camposFaltando(r).length === 0 && r.cacheHash === r.sha256;
function indexar(itens, rotulo, erros) {
  const mapa = new Map(), vistos = new Set();
  for (const item of itens) {
    if (!item || !caminhoSeguro(item.path)) { erros.push(`${rotulo}: path inválido`); continue; }
    const chave = item.path.toLowerCase();
    if (vistos.has(chave)) { erros.push(`${rotulo}: path duplicado ${item.path}`); continue; }
    vistos.add(chave); mapa.set(item.path, item);
  }
  return mapa;
}
export function validarManifestoMidias({ midias, registros, base, ids }) {
  const erros = [];
  if (![midias, registros, base, ids].every(Array.isArray) || !ids.length || ids.some(x => typeof x !== "string" || !x) || new Set(ids).size !== ids.length) {
    return { erros: ["inventário, base ou IDs inválidos"], porJogo: {}, delta: 0 };
  }
  const jogos = new Set(ids), porJogo = Object.fromEntries(ids.map(id => [id,0]));
  const observados = indexar(midias, "mídia", erros), previstos = indexar(registros, "manifesto", erros), anteriores = indexar(base, "base", erros);
  // Caminho e bytes idênticos à base observada não entram no delta. Para mover ou reutilizar
  // em outro path, só um registro previamente comprovado evita novo
  // delta. Remoções não subtraem nada; renomear material pendente não o libera.
  const hashesBase = new Set([...anteriores.values()].filter(r => registroComprovado(r, jogos)).map(r => `${r.sha256}:${r.bytes}`));
  let delta = 0;
  for (const [path, m] of observados) {
    const r = previstos.get(path);
    if (!r) erros.push(`${path}: sem registro`);
    else {
      if (r.sha256 !== m.sha256 || !SHA.test(r.sha256)) erros.push(`${path}: hash divergente`);
      if (r.bytes !== m.bytes) erros.push(`${path}: bytes divergentes`);
      if (r.situacao !== "comprovada") erros.push(`${path}: origem ainda não comprovada`);
      const faltam = camposFaltando(r);
      if (faltam.length) erros.push(`${path}: campos obrigatórios ausentes: ${faltam.join(", ")}`);
      if (r.cacheHash !== m.sha256) erros.push(`${path}: cache não versionado pelo hash`);
      if (!listaValida(r.consumidores, jogos) || !Array.isArray(m.consumidores) || m.consumidores.length !== r.consumidores.length || m.consumidores.some(id => !r.consumidores.includes(id))) erros.push(`${path}: consumidores divergentes`);
    }
    if (!bytesValidos(m.bytes) || !SHA.test(m.sha256)) { erros.push(`${path}: bytes/hash inválidos`); continue; }
    if (!listaValida(m.consumidores, jogos)) erros.push(`${path}: consumidores desconhecidos ou ausentes`);
    else for (const id of m.consumidores) porJogo[id] += m.bytes;
    const anterior=anteriores.get(path);
    const intacto=anterior?.sha256===m.sha256&&anterior?.bytes===m.bytes;
    if (!intacto&&!hashesBase.has(`${m.sha256}:${m.bytes}`)) delta += m.bytes;
  }
  for (const path of previstos.keys()) if (!observados.has(path)) erros.push(`${path}: registro sem arquivo`);
  for (const [id, bytes] of Object.entries(porJogo)) if (bytes > LIMITE_JOGO) erros.push(`${id}: ${bytes} bytes excedem ${LIMITE_JOGO}`);
  if (delta > LIMITE_ETAPA) erros.push(`delta: ${delta} bytes excedem ${LIMITE_ETAPA}`);
  return { erros, porJogo, delta };
}
