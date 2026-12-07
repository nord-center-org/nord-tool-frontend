// Exercita a interface servida pelo build: mobile, proporção, retorno, preferência e favicon.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const deps = path.resolve(process.env.NORD_QA_NODE_MODULES ?? "node_modules");
const { chromium } = require(path.join(deps, "playwright-core"));

async function testar() {
  const root = path.resolve("dist");
  const caddy = fs.readFileSync("Caddyfile", "utf8");
  const headers = [...caddy.matchAll(/Content-Security-Policy "([^"]+)"/g)].map(x => x[1]);
  const ext = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".png": "image/png" };
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, "http://localhost");
    let arquivo = path.resolve(root, "." + u.pathname);
    if (!arquivo.startsWith(root + "/")) return res.writeHead(404).end();
    if (!fs.existsSync(arquivo) && u.pathname === "/gestao/games") arquivo = path.join(root, "index.html");
    if (!fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) return res.writeHead(404).end();
    if (u.pathname.startsWith("/games-player/ps2/")) {
      res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
      res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
      res.setHeader("Content-Security-Policy", headers[1]);
    }
    if (u.pathname.startsWith("/games-player/snes/")) res.setHeader("Content-Security-Policy", headers[0]);
    res.writeHead(200, { "content-type": ext[path.extname(arquivo)] ?? "application/octet-stream" }).end(fs.readFileSync(arquivo));
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port;
  let browser;
  try {
    const bin = (await import(pathToFileURL(require.resolve("@sparticuz/chromium", { paths: [path.dirname(deps)] })))).default;
    browser = await chromium.launch({ executablePath: await bin.executablePath(), args: bin.args });
    const page = await browser.newPage({ viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true });
    const erros = [];
    page.on("pageerror", e => erros.push(e.message));
    for (const sistema of ["snes", "ps2"]) {
      await page.goto(origin + "/games-player/" + sistema + "/index.html");
      let executando = null;
      if (sistema === "snes" && process.env.NORD_QA_TEST_ROM) {
        await page.locator("#rom").setInputFiles(process.env.NORD_QA_TEST_ROM);
        await page.getByRole("button", { name: "Jogar", exact: true }).click();
        await page.waitForFunction(() => document.querySelector("#estado")?.textContent.startsWith("Em execução"));
        executando = await page.locator("#estado").textContent();
      }
      const icon = await page.locator('link[rel="icon"]').getAttribute("href");
      assert.equal(icon, "/icones/icone-32.png?v=7");
      assert.equal((await page.request.get(origin + icon)).status(), 200);
      await page.getByRole("button", { name: "Configurações do jogo" }).click();
      const painel = page.getByRole("dialog", { name: "Configurações do jogo" });
      await painel.waitFor();
      const video = painel.getByRole("combobox");
      await video.selectOption("16:9");
      await painel.getByRole("checkbox").uncheck();
      if (sistema === "snes") await painel.getByRole("slider").fill("35");
      await painel.getByRole("button", { name: "Voltar ao jogo" }).click();
      await painel.waitFor({ state: "hidden" });
      const caixa = await page.locator("canvas").first().boundingBox();
      assert(caixa.width <= 390 && Math.abs(caixa.width / caixa.height - 16 / 9) < .05, JSON.stringify(caixa));
      assert(await page.locator(sistema === "snes" ? "#controles" : "#toque").isHidden());
      if (executando) assert.equal(await page.locator("#estado").textContent(), executando);
      await page.reload();
      await page.getByRole("button", { name: "Configurações do jogo" }).click();
      assert.equal(await painel.getByRole("combobox").inputValue(), "16:9");
      assert.equal(await painel.getByRole("checkbox").isChecked(), false);
      if (sistema === "snes") assert.equal(await painel.getByRole("slider").inputValue(), "35");
      console.log("PASS", sistema, "mobile, 16:9, controle virtual, ícone e preferências");
    }
    const fixture = { id: 904, nome: "Teste", email: "teste@example.invalid", perfil: "USUARIO", permissoes: [{ cdModulo: "GAMES", cdAcao: "LEITURA" }] };
    await page.addInitScript(u => sessionStorage.setItem("@NordTool:sessao", JSON.stringify({
      token: "somente-fixture", expiraEm: new Date(Date.now() + 3600000).toISOString(),
      sessaoExpiraEm: new Date(Date.now() + 3600000).toISOString(), usuario: u,
    })), fixture);
    await page.route("**/*", async r => {
      const u = new URL(r.request().url());
      if (u.origin !== origin) return r.abort();
      if (!u.pathname.startsWith("/api/")) return r.continue();
      let json = [];
      if (u.pathname.endsWith("/auth/me")) json = fixture;
      if (u.pathname.endsWith("/sac/novidades")) json = { chamados: [], abertos: null };
      if (u.pathname.endsWith("/avatares/meu")) json = null;
      if (u.pathname.endsWith("/resumo") || u.pathname.includes("/games/resumo/")) {
        json = { meus: { nrRecorde: 0, nrVitorias: 0, nrPartidas: 0 }, ranking: [], conquistas: [], historico: [] };
      }
      return r.fulfill({ json });
    });
    await page.goto(origin + "/gestao/games?aba=biblioteca");
    await page.getByRole("button", { name: "Encaixe Versus", exact: true }).click();
    await page.getByRole("dialog", { name: "Encaixe Versus" }).getByRole("button", { name: /^(Jogar|Começar a Copa)/ }).click();
    const configuracao = page.getByRole("button", { name: "Configurações do jogo" });
    await configuracao.waitFor();
    const arena = page.locator("canvas").last();
    const antes = await arena.boundingBox();
    await configuracao.click();
    const ajustes = page.getByRole("dialog", { name: "Configurações do jogo" });
    await ajustes.getByRole("combobox").selectOption("65");
    await ajustes.getByRole("slider").fill("45");
    await ajustes.getByRole("button", { name: "Voltar ao jogo" }).click();
    const depois = await arena.boundingBox();
    assert(antes && depois && antes.width > depois.width && antes.height > depois.height, JSON.stringify({ antes, depois }));
    await configuracao.click();
    assert.equal(await ajustes.getByRole("slider").inputValue(), "45");
    await ajustes.getByRole("button", { name: "Configurar controles" }).click();
    console.log("PASS", "arena, redimensionamento e acesso aos controles sem sair");
    assert.deepEqual(erros, []);
  } finally {
    try { await browser?.close(); } finally { server.close(); }
  }
}
testar().catch(e => { console.error(e); process.exitCode = 1; });
