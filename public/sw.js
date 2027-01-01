/*
 * Service worker do NordTool: recebe as notificações push (demandas, horários, prazos, SAC) e abre a tela certa
 * ao tocar. Desde a SPEC-40 E115 parte 2 também guarda a tela de abertura para abrir sem internet:
 * - a página do app é buscada sempre na rede primeiro; a cópia guardada só é usada quando a rede falha;
 * - os arquivos de /assets/ (nomes com hash, que nunca mudam) ficam guardados depois de usados;
 * - quando a página publicada muda, os arquivos da versão anterior são apagados;
 * - nada da API nem de outro site é guardado, e Configurações > Uso sem internet limpa tudo.
 */
const CACHE_PAGINA = "nordtool-abertura-pagina-v1";
const CACHE_ARQUIVOS = "nordtool-abertura-arquivos-v1";
const PREFIXO_CACHE = "nordtool-abertura-";
// Páginas estáticas que não são o app (têm o próprio HTML) ficam de fora.
const FORA_DO_APP = ["/games-player/", "/conheca", "/drumcam", "/licencas", "/app/", "/compartilhar/", "/texturas/", "/icones/"];

const doApp = caminho => !FORA_DO_APP.some(p => caminho.startsWith(p));

async function paginaDaRede(pedido) {
  const resposta = await fetch(pedido);
  const tipo = resposta.headers.get("content-type") || "";
  if (resposta.ok && resposta.type === "basic" && tipo.includes("text/html")) {
    try {
      const nova = await resposta.clone().text();
      const cache = await caches.open(CACHE_PAGINA);
      const antiga = await cache.match("/");
      if (antiga && (await antiga.text()) !== nova) await caches.delete(CACHE_ARQUIVOS);
      await cache.put("/", new Response(nova, { headers: { "content-type": tipo } }));
    } catch (e) { /* sem espaço ou cache indisponível: segue só com a rede */ }
  }
  return resposta;
}

async function paginaSemRede(pedido) {
  try { return await paginaDaRede(pedido); } catch (erro) {
    const guardada = await caches.match("/", { cacheName: CACHE_PAGINA });
    if (guardada) return guardada;
    throw erro;
  }
}

async function arquivo(pedido) {
  const guardado = await caches.match(pedido, { cacheName: CACHE_ARQUIVOS });
  if (guardado) return guardado;
  const resposta = await fetch(pedido);
  // Um arquivo que sumiu pode voltar como a página do app (HTML): esse não é guardado.
  if (resposta.ok && resposta.type === "basic" && !(resposta.headers.get("content-type") || "").includes("text/html")) {
    try { await (await caches.open(CACHE_ARQUIVOS)).put(pedido, resposta.clone()); } catch (e) { /* sem espaço */ }
  }
  return resposta;
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", evento => evento.waitUntil((async () => {
  const nomes = await caches.keys();
  await Promise.all(nomes.filter(n => n.startsWith(PREFIXO_CACHE) && n !== CACHE_PAGINA && n !== CACHE_ARQUIVOS).map(n => caches.delete(n)));
  await self.clients.claim();
})()));

self.addEventListener("fetch", evento => {
  const pedido = evento.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;
  if (pedido.mode === "navigate" && doApp(url.pathname)) { evento.respondWith(paginaSemRede(pedido)); return; }
  if (url.pathname.startsWith("/assets/")) evento.respondWith(arquivo(pedido));
});

self.addEventListener("message", evento => {
  if (!evento.data || evento.data.tipo !== "limpar-abertura") return;
  evento.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(n => n.startsWith(PREFIXO_CACHE)).map(n => caches.delete(n)));
  })());
});

self.addEventListener("push", evento => {
  let dados = {};
  try { dados = evento.data ? evento.data.json() : {}; } catch (e) { dados = { body: evento.data ? evento.data.text() : "" }; }
  const titulo = dados.title || "NordTool";
  evento.waitUntil(self.registration.showNotification(titulo, {
    body: dados.body || "",
    icon: "/icones/icone-192.png",
    badge: "/icones/selo-96.png",
    tag: dados.tag || undefined,
    renotify: Boolean(dados.tag),
    data: { url: typeof dados.url === "string" && dados.url.startsWith("/") ? dados.url : "/" },
  }));
});

self.addEventListener("notificationclick", evento => {
  evento.notification.close();
  const destino = new URL((evento.notification.data && evento.notification.data.url) || "/", self.location.origin).href;
  evento.waitUntil((async () => {
    const janelas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const janela of janelas) {
      const url = new URL(janela.url);
      // A sessão do emulador roda noutra aba e não deve ser interrompida por um aviso.
      if (url.origin === self.location.origin && !url.pathname.startsWith("/games-player/")) {
        await janela.focus();
        if ("navigate" in janela) { try { await janela.navigate(destino); } catch (e) { /* abre pela janela atual */ } }
        return;
      }
    }
    await self.clients.openWindow(destino);
  })());
});
