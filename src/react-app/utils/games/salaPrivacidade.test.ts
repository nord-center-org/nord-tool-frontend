import {test} from "node:test";
import assert from "node:assert/strict";
import {SalaAnfitriaoWilddraw,buscarSalasNativas,fragmentoConviteParaDestino,lerPrivacidadeSalaNativa,linkSalaConfirmada} from "./salaPrivacidade.ts";
import {lerConviteSala,linkDoControle} from "./sala.ts";
const token="ABCDEFGHIJKLMNOPQRSTUV",origem="https://app.example",sala="AB3K",destino="/gestao/games/controle?sala="+sala;
const agora=Date.parse("2026-12-29T10:00:00Z"),expiraEm="2026-12-29T10:10:00Z";
test("convite secreto atravessa login somente como fragmento, nunca no retorno codificado",()=>{
 const link=linkDoControle(origem,sala,token), url=new URL(link);
 assert.equal(url.searchParams.get("sala"),sala);assert.equal(url.search.includes(token),false);
 const login=new URL(origem+"/login?voltar="+encodeURIComponent(url.pathname+url.search)+fragmentoConviteParaDestino(url.pathname+url.search,url.hash));
 assert.equal(login.search.includes(token),false);assert.equal(login.searchParams.get("voltar"),destino);
 const retomada=login.searchParams.get("voltar")!+fragmentoConviteParaDestino(destino,login.hash);
 assert.equal(retomada,destino+"#convite="+token);assert.equal(lerConviteSala(new URL(origem+retomada).hash),token);
});
test("não transfere fragmento para outro destino, sala inválida ou parâmetros estranhos",()=>{
 const hash="#convite="+token;
 for(const d of ["/","//evil.test"+destino,"https://evil.test"+destino,"/gestao/games?"+sala,destino+"&next=https://evil.test",destino+"&sala=DK9A",destino+"#x","/gestao/games/controle?sala=AB","/gestao/games/controle?sala=ab3k","/gestao/games/controle?sala=O01I"])assert.equal(fragmentoConviteParaDestino(d,hash),"",d);
 for(const h of ["#convite=bad","#convite="+token+"&x=1","#"+token,""])assert.equal(fragmentoConviteParaDestino(destino,h),"");
 assert.throws(()=>linkDoControle(origem,sala,"BAD"));
});
test("QR só é produzido com estado confirmado, convite válido e não vencido",()=>{
 const publica=lerPrivacidadeSalaNativa({suportada:true,privada:false,convite:null,expiraEm:null});
 const privada=lerPrivacidadeSalaNativa({suportada:true,privada:true,convite:token,expiraEm});
 assert.equal(linkSalaConfirmada(origem,sala,null,agora),null);
 assert.equal(linkSalaConfirmada(origem,sala,publica,agora),origem+destino);
 assert.equal(linkSalaConfirmada(origem,sala,privada,agora),origem+destino+"#convite="+token);
 assert.equal(linkSalaConfirmada(origem,sala,privada,Date.parse(expiraEm)),null);
 assert.equal(linkSalaConfirmada(origem,sala,lerPrivacidadeSalaNativa({suportada:true,privada:true,convite:null,expiraEm:null}),agora),null);
 for(const i of [{suportada:false,privada:true,convite:token,expiraEm},{suportada:true,privada:false,convite:token,expiraEm},{suportada:true,privada:true,convite:"bad",expiraEm},{suportada:true,privada:true,convite:token,expiraEm:"bad"}])assert.equal(lerPrivacidadeSalaNativa(i),null);
});
test("busca por nome, jogo, código e acentos sem mostrar jogo desconhecido",()=>{
 const salas=[{codigo:sala,jogo:"limiar",anfitriaoNome:"Célia"},{codigo:"DK9A",jogo:"kart",anfitriaoNome:"Rui"},{codigo:"X7YA",jogo:"oculto"}];
 const catalogo=[{id:"limiar",nome:"Wilddraw"},{id:"kart",nome:"Nord Kart"}];
 assert.deepEqual(buscarSalasNativas(salas,catalogo,"celia"),[salas[0]]);
 assert.deepEqual(buscarSalasNativas(salas,catalogo,"wilddraw"),[salas[0]]);
 assert.deepEqual(buscarSalasNativas(salas,catalogo,"dk9a","limiar"),[]);
 assert.deepEqual(buscarSalasNativas(salas,catalogo,""),salas.slice(0,2));
});

test("registro do host não é sobrescrito pelo encerramento tardio da sala anterior",()=>{
 const r=new SalaAnfitriaoWilddraw(),a=Symbol(),b=Symbol();let vistos=0;
 const sair=r.assinar(()=>{vistos++;});assert.equal(r.ler(),null);
 r.confirmar(a,"AB3K");assert.equal(r.ler(),"AB3K");assert.equal(vistos,1);
 r.confirmar(a,"AB3K");assert.equal(vistos,1);
 r.confirmar(b,"DK9A");r.liberar(a);assert.equal(r.ler(),"DK9A");
 r.confirmar(a,"O01I");assert.equal(r.ler(),"DK9A");
 r.liberar(b);assert.equal(r.ler(),null);assert.equal(vistos,3);
 sair();r.confirmar(a,"AB3K");assert.equal(vistos,3);
});
