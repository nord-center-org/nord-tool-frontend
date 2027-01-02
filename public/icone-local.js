// No ambiente local (o Vite em localhost), a aba do navegador mostra o ícone com um selo verde e um L, para
// diferenciar do site publicado. O Exe (tauri.localhost), o develop e a produção seguem com o ícone normal.
(function () {
  var h = location.hostname;
  if (h !== "localhost" && h !== "127.0.0.1" && h !== "[::1]" && h !== "::1") return;
  var antigos = document.querySelectorAll('link[rel="icon"]');
  for (var i = 0; i < antigos.length; i++) antigos[i].parentNode.removeChild(antigos[i]);
  var icone = document.createElement("link");
  icone.rel = "icon";
  icone.type = "image/svg+xml";
  icone.href = "/icones/icone-local.svg?v=1";
  document.head.appendChild(icone);
})();
