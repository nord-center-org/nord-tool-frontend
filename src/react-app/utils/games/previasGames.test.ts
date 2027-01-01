import {test} from "node:test";import assert from "node:assert/strict";import {previaDoJogo} from "./previasGames.ts";
test("prévia sem manifesto aprovado usa capa; recusa URL externa, hash e orçamento inválidos",()=>{
 const sha="a".repeat(64),p={jogo:"kart",arquivo:"/games-player/previas/kart-aaaaaaaaaaaa.webm",sha256:sha,bytes:45000};
 assert.equal(previaDoJogo("kart"),null);assert.deepEqual(previaDoJogo("kart",[p]),p);
 for(const r of [{...p,arquivo:"https://example.com/kart.webm"},{...p,sha256:"invalid"},{...p,bytes:2000001},{...p,jogo:"cartas"}])assert.equal(previaDoJogo("kart",[r]),null);
});

test("recusa caminho não versionado, tamanho não inteiro e id impróprio",()=>{const p={jogo:"kart",arquivo:"/games-player/previas/kart-aaaaaaaaaaaa.webm",sha256:"a".repeat(64),bytes:45_000};for(const v of [{...p,arquivo:"/games-player/previas/kart-aaaaaaaaaaaa.webm?x=1"},{...p,bytes:NaN},{...p,bytes:1.5},{...p,bytes:0},{...p,arquivo:"/games-player/previas/../kart-aaaaaaaaaaaa.webm"}])assert.equal(previaDoJogo("kart",[v]),null);assert.equal(previaDoJogo("__proto__",[]),null);});
