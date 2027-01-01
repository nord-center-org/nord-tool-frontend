// E338: prova no WASM LakeSnes e IndexedDB reais. Cartucho original gerado
// em memória, sem mídia externa, conta real, sala ou hardware físico.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require(process.env.QA_PW ?? "playwright-core");
const root = path.resolve(__dirname,"../..","public");
const mime = {".html":"text/html",".mjs":"text/javascript",".js":"text/javascript",".css":"text/css",".png":"image/png"};
const server = http.createServer((req,res)=>{
  const url = new URL(req.url,"http://localhost");
  if (url.pathname === "/qa-snes-slots") {
    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.end("<!doctype html><title>QA SNES</title>"); return;
  }
  const file = path.resolve(root,"."+url.pathname);
  if (!file.startsWith(root+path.sep) || !/^\/(games-player|icones)\//.test(url.pathname) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end(); return;
  }
  res.setHeader("Content-Type",mime[path.extname(file)] ?? "application/octet-stream");
  fs.createReadStream(file).pipe(res);
});
(async()=>{
  for (const item of [path.join(root,"games-player/snes/index.html"),path.resolve(root,"../games-player/ps2/index.html")]) {
    assert.match(fs.readFileSync(item,"utf8"), /href="\.\.\/compatibilidade\.html" target="_blank" rel="noopener noreferrer"/);
  }
  await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
  const base="http://127.0.0.1:"+server.address().port;
  let browser;
  try {
    browser=await chromium.launch({...(process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{channel:"msedge"}),headless:true});
    const page=await browser.newPage({viewport:{width:1024,height:700}});
    const erros=[], externos=[];
    page.on("pageerror",e=>erros.push(e.message));
    await page.route("**/*",r=>{
      if (r.request().url().startsWith(base+"/")) return r.continue();
      externos.push(r.request().url()); return r.abort();
    });
    await page.goto(base+"/qa-snes-slots");
    const hashes=await page.evaluate(async()=>{
      const {criarMotor}=await import("/games-player/snes/lake/motor.mjs");
      const {gravarSlot,listarSlots}=await import("/games-player/rom-slots.mjs");
      const rom=new Uint8Array(32768).fill(0xea);
      // Programa original de diagnóstico: inicializa CPU e repete um laço.
      rom.set([0x78,0x18,0xfb,0x80,0xfe]);
      rom.set(new TextEncoder().encode("NORDTOOL SLOTS QA   "),0x7fc0);
      rom.set([0x20,0,5,0,1,0x33,0,0xcb,0xed,0x34,0x12],0x7fd5);
      new DataView(rom.buffer).setUint16(0x7ffc,0x8000,true);
      const hex=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
      const sha=await hex(rom), escopo="snes:fixture-a:"+sha;
      const motor=await criarMotor(rom,{multitap:true}), estados=[];
      try {
        for (let n=1;n<=5;n++) {
          for (let f=0;f<n+2;f++) motor.runFrame();
          const estado=motor.capturarEstado();
          estados.push(await hex(estado));
          await gravarSlot(escopo,n,{motor:"fixture-lake",rom:sha,estado},"QA original");
        }
        if ((await listarSlots(escopo)).filter(Boolean).length!==5) throw Error("cinco slots não preenchidos");
        sessionStorage.setItem("fixture-sha",sha);
        return estados;
      } finally {motor.close();}
    });
    assert.equal(new Set(hashes).size,5);
    await page.reload();
    const resultado=await page.evaluate(async()=>{
      const {criarMotor}=await import("/games-player/snes/lake/motor.mjs");
      const {lerSlot,listarSlots}=await import("/games-player/rom-slots.mjs");
      const sha=sessionStorage.getItem("fixture-sha"),escopo="snes:fixture-a:"+sha;
      const rom=new Uint8Array(32768).fill(0xea);
      rom.set([0x78,0x18,0xfb,0x80,0xfe]);
      rom.set(new TextEncoder().encode("NORDTOOL SLOTS QA   "),0x7fc0);
      rom.set([0x20,0,5,0,1,0x33,0,0xcb,0xed,0x34,0x12],0x7fd5);
      new DataView(rom.buffer).setUint16(0x7ffc,0x8000,true);
      const hex=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
      const motor=await criarMotor(rom,{multitap:true}), restaurados=[];
      try {
        for(let n=1;n<=5;n++){
          const item=await lerSlot(escopo,n);
          if(item.rom!==sha||item.motor!=="fixture-lake")throw Error("escopo incompatível");
          motor.restaurarEstado(item.estado);
          restaurados.push(await hex(motor.capturarEstado()));
        }
        let sextoRecusado=false;
        try {await lerSlot(escopo,6);} catch {sextoRecusado=true;}
        return {restaurados,sextoRecusado,outraConta:(await listarSlots("snes:fixture-b:"+sha)).every(x=>x===null),
          outroCartucho:(await listarSlots("snes:fixture-a:"+("0".repeat(64)))).every(x=>x===null)};
      } finally {motor.close();}
    });
    assert.deepEqual(resultado,{restaurados:hashes,sextoRecusado:true,outraConta:true,outroCartucho:true});
    for(const [width,height] of [[1024,700],[390,844]]){
      await page.setViewportSize({width,height});
      await page.goto(base+"/games-player/compatibilidade.html");
      assert.equal(await page.getByRole("table").count(),1);
      assert.equal(await page.getByRole("row").count(),7);
      assert.equal(await page.getByText("Online incompatível",{exact:true}).count(),1);
      assert.equal(await page.getByText("4 e 5 testados",{exact:true}).count(),1);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"página não deve transbordar");
      if(process.env.QA_SCREENSHOTS)await page.screenshot({path:path.join(process.env.QA_SCREENSHOTS,"matriz-"+width+".png")});
    }
    assert.deepEqual(erros,[]);assert.deepEqual(externos,[]);
    console.log("PASS SNES: 5 estados distintos, reload, restauração byte exata, sexto recusado, conta/cartucho separados; matriz desktop/mobile.",resultado);
  } finally {await browser?.close();server.closeAllConnections();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
