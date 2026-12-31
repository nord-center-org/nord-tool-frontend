// Identifica mídia distribuída pelo Vite e seus consumidores, independentemente
// do manifesto de procedência. Inclui assets de dependências comuns, imports
// estáticos e pontos de entrada opcionais de cada jogo; não segue rotas alheias.
const EXT = /\.(?:png|jpe?g|gif|webp|avif|svg|bmp|ico|ktx2?|dds|hdr|exr|tga|tiff?|mp3|wav|ogg|oga|opus|m4a|aac|flac|aiff|mid|midi|mp4|webm|mov|glb|gltf|obj|fbx|stl|ttf|otf|woff2?|eot)(?:\.(?:gz|br|zst))?$/i;
export const eMidia = p => typeof p === "string" && EXT.test(p);
const JOGOS = "src/react-app/components/games/jogos/";
const PAGINA = "src/react-app/pages/Games.tsx";
const jogoDaPasta = pasta => pasta === "runGun" ? "run" : pasta;
export function consumidoresDoBuild(manifest, ids) {
  const erros = [], arquivos = new Map(), textos = new Map(), validos = new Set(ids);
  const app = manifest["index.html"]?.isEntry ? "index.html" : Object.keys(manifest).find(k => manifest[k]?.isEntry);
  function visitar(chave, consumidor, vistos, incluirDinamicos) {
    if (vistos.has(chave)) return;
    vistos.add(chave);
    const no = manifest[chave];
    if (!no) { erros.push(`dependência ausente: ${chave}`); return; }
    for (const arq of [no.file, ...(no.css ?? [])].filter(x=>typeof x === "string" && /\.(?:js|mjs|css|html)$/.test(x))) {
      if (!textos.has(arq)) textos.set(arq, new Set()); textos.get(arq).add(consumidor);
    }
    for (const arq of [no.file, ...(no.assets ?? [])].filter(eMidia)) {
      if (!arquivos.has(arq)) arquivos.set(arq, new Set());
      arquivos.get(arq).add(consumidor);
    }
    for (const dep of no.imports ?? []) visitar(dep, consumidor, vistos, incluirDinamicos);
    // A entrada raiz do aplicativo contém o roteador: seus imports dinâmicos são rotas, não mídia do jogo.
    if (incluirDinamicos && chave !== app) for (const dep of no.dynamicImports ?? []) visitar(dep, consumidor, vistos, true);
  }
  if (!app) erros.push("entrada da app ausente");
  const entradas = Object.keys(manifest).filter(k => manifest[k]?.isDynamicEntry && k.startsWith(JOGOS));
  const mapa = new Map(ids.map(j => [j, []]));
  for (const k of entradas) {
    const id = jogoDaPasta(k.slice(JOGOS.length).split("/")[0]);
    if (!validos.has(id)) erros.push(`entrada sem ID conhecido: ${k}`);
    else mapa.get(id).push(k);
  }
  for (const id of ids) {
    const vistos = new Set();
    if (app) visitar(app, id, vistos, false);
    visitar(PAGINA, id, vistos, false);
    // Um novo jogo sem entrada mensurável não pode se declarar sem mídia.
    if (mapa.get(id).length === 0) erros.push(`sem entrada dinâmica: ${id}`);
    // Nova visita com dependências opcionais: uma dependência já visitada no
    // shell estático pode ela própria importar mídia sob demanda no jogo.
    const opcionais = new Set();
    for (const k of mapa.get(id)) visitar(k, id, opcionais, true);
    for (const k of manifest[PAGINA]?.dynamicImports ?? []) if (!k.startsWith(JOGOS)) visitar(k, id, opcionais, true);
  }
  const ordenar = mapa => [...mapa].map(([path, jogos]) => ({ path, consumidores: [...jogos].sort() })).sort((a,b) => a.path.localeCompare(b.path));
  return { erros: [...new Set(erros)], arquivos: ordenar(arquivos), textos: ordenar(textos) };
}
