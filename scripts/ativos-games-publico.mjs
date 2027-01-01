import path from "node:path";
import { eMidia } from "./ativos-games-build.mjs";
const RAIZ = "games-player/";
const EMULACAO = /^(?:snes|ps2)\//;
const ROM = /\.(?:rom|sfc|smc|nes|iso|chd|cue|bin|bios|zip|7z|rar)(?:\.(?:gz|br|zst))?$/i;
// "paths" vem da enumeração independente do build público, não dos registros.
// "referencias" vem dos HTML/CSS/chunks alcançáveis e dos scripts públicos do jogo.
export function consumidoresPublicos({ paths, referencias, ids }) {
  const validos = new Set(ids), erros = [], mapa = new Map(), publicos = new Set(paths);
  function incluir(path, consumidores) {
    if (!publicos.has(path)) { erros.push(`mídia pública referenciada ausente: ${path}`); return; }
    if (!mapa.has(path)) mapa.set(path, new Set());
    for (const id of consumidores) {
      if (!validos.has(id)) erros.push(`${path}: consumidor desconhecido: ${id}`);
      else mapa.get(path).add(id);
    }
  }
  for (const path of paths) {
    if(path === "favicon.ico") { incluir(path,ids); continue; }
    if (!path.startsWith(RAIZ)) continue;
    const rel = path.slice(RAIZ.length);
    if (ROM.test(rel)) { erros.push(`arquivo de mídia/ROM/arquivo binário não permitido no player: ${path}`); continue; }
    if (!eMidia(rel)) continue;
    if (EMULACAO.test(rel)) { erros.push(`${path}: mídia de emulação exige classificação e origem próprias`); continue; }
    // Capas seguem os IDs estáveis. O SVG histórico de 1945 pertence a run.
    const capa = /^capas\/([^/]+)\./.exec(rel)?.[1];
    const idPasta = rel.split("/")[0];
    const id = capa === "1945-esquadrao" ? "run" : capa === "wilddraw-portal" ? "limiar" : capa ?? (idPasta === "wilddraw" ? "limiar" : validos.has(idPasta) ? idPasta : null);
    if (id && !validos.has(id)) { erros.push(`${path}: capa sem ID conhecido`); continue; }
    incluir(path,id ? [id] : ids); // Compartilhado/sem pasta de jogo: atribuição conservadora a todos.
  }
  for (const ref of referencias) {
    const { path, consumidores } = ref;
    if (eMidia(path)) incluir(path, consumidores);
  }
  return { erros: [...new Set(erros)], arquivos: [...mapa].map(([path,jogos])=>({path:`public/${path}`,consumidores:[...jogos].sort()})).sort((a,b)=>a.path.localeCompare(b.path)) };
}
// Busca nomes exatos, inclusive em strings/CSS/HTML. Um caminho com prefixo
// variável fora de games-player precisa de evidência/revisão adicional.
export function referenciasPublicas(texto, paths, consumidores) {
  const achados = new Set();
  for (const path of paths.filter(eMidia)) if (texto.includes(`/${path}`)) achados.add(path);
  for (const match of texto.matchAll(/(?:["'`(=])\/?(games-player\/[a-z0-9_./%-]+)(?=["'`)?#\s])/gi)) {
    if (eMidia(match[1])) achados.add(match[1]);
  }
  return [...achados].map(path=>({path,consumidores}));
}

// O gate não aceita arquivos de mídia escondidos em data URIs no bundle:
// extraia a mídia para arquivo com origem/hash/bytes/cache/fallback próprios.
// Prefixos sem payload usados para geração procedural em runtime são permitidos.
export function midiasInline(texto) {
  return [...texto.matchAll(/data:(?:(?:image|audio|video|font|model)\/[a-z0-9.+-]+|application\/(?:font-woff2?|x-font-ttf|octet-stream))(?:;[^,\s"'`]+)*,[^\s"'`)]{1,}/gi)].filter(m => !/^\$\{[a-z_$][\w$]*\}$/i.test(m[0].slice(m[0].indexOf(",")+1))).map(m => ({ indice: m.index, mime: m[0].slice(0,m[0].indexOf(",")), bytes: Buffer.byteLength(m[0]) }));
}
const E_TEXTO = /\.(?:m?js|css|html|webmanifest|json)$/i;
export const eTextoPublico = p => typeof p === "string" && E_TEXTO.test(p);
export function consumidorPastaPublica(p, ids) {
  const pasta=p.startsWith(RAIZ)?p.slice(RAIZ.length).split("/")[0]:null;
  const id=pasta==="wilddraw"?"limiar":pasta;
  return id&&ids.includes(id)?[id]:ids;
}
// Referências transitivas para texto público fora das raízes (e mídias
// relativas). Não executa JS nem abre URLs; resolve somente paths do bundle.
export function caminhosPublicosEmTexto(texto, paths, origem) {
  const achados=new Set();
  for(const p of paths) if((eTextoPublico(p)||eMidia(p))&&texto.includes(`/${p}`)) achados.add(p);
  if(origem){
    const conhecidos=new Set(paths);
    const incluir=(literal,explicito=false)=>{
      const valor=literal.split(/[?#]/)[0];
      if(!valor||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(valor)||!/^[a-z0-9_./%-]+$/i.test(valor))return;
      const p=valor.startsWith("/")?valor.slice(1):path.posix.normalize(path.posix.join(path.posix.dirname(origem),valor));
      if(!p.startsWith("../")&&(eMidia(p)||eTextoPublico(p))&&(explicito||conhecidos.has(p)))achados.add(p);
    };
    for(const m of texto.matchAll(/["'`]([a-z0-9_./%-]+(?:[?#][^"'`\s]*)?)["'`]/gi)) incluir(m[1],/^\.{1,2}\//.test(m[1]));
    for(const m of texto.matchAll(/url\(\s*(?:["']([^"']+)["']|([^"'()\s]+))\s*\)/gi))incluir(m[1]??m[2],true);
    for(const m of texto.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi))incluir(m[1],true);
  }
  return [...achados];
}