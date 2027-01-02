import test from 'node:test';import assert from 'node:assert/strict';import {filtrarSalas,versaoDiretorio,nomePublicoDiretorio,modoDiretorio,type SalaDiretorio} from './diretorioSalas.ts';
const contrato={versao:1,protocolo:'nativo',autoridade:'anfitriao',vagas:8,espectadores:12},cat=[{id:'kart',nome:'Nord Kart'},{id:'bombas',nome:'Bombardeio'}],a={codigo:'AB3K',jogo:'kart',jogadores:2,anfitriaoConectado:true,emPartida:true,modo:'voltas',contrato,anfitriaoNome:'João',nomesJogadores:['Helena']},b={codigo:'CD4X',jogo:'bombas',jogadores:1,anfitriaoConectado:true,emPartida:false,anfitriaoNome:'Nicolas'},c={...a,codigo:'EF5Z',contrato:{...contrato,versao:2}},d={...a,codigo:'GH6Z',anfitriaoConectado:false};const todas:SalaDiretorio[]=[a,b,c,d],padrao={busca:'',modo:'',versao:'',estado:''};
test('diretorio mostra jogos conhecidos e hosts online; pesquisa jogador sem acento',()=>{assert.deepEqual(filtrarSalas(todas,cat,undefined,padrao).map(s=>s.codigo),['AB3K','CD4X','EF5Z']);assert.deepEqual(filtrarSalas(todas,cat,undefined,{...padrao,busca:'joao'}).map(s=>s.codigo),['AB3K','EF5Z']);assert.equal(filtrarSalas(todas,cat,'bombas',{...padrao,busca:'Helena'}).length,0);});
test('filtros modo, versao e ocupacao, sem confundir legado com incompativel',()=>{assert.equal(versaoDiretorio(c),'incompativel');assert.equal(versaoDiretorio(b),'legado');assert.deepEqual(filtrarSalas(todas,cat,undefined,{...padrao,modo:'voltas',versao:'v1'}).map(s=>s.codigo),['AB3K']);assert.deepEqual(filtrarSalas(todas,cat,undefined,{...padrao,estado:'livre'}).map(s=>s.codigo),['CD4X']);});


test("mantém busca por código, oculta sala privada e nomes de login; null é incompatível",()=>{
 const lista=[...todas,{...a,codigo:"JK7L",privada:true},{...a,codigo:"https://x"},{...a,codigo:"MN8P",anfitriaoNome:"conta@exemplo.invalid",nomesJogadores:["987654"],modo:"<script>"}];
 assert.deepEqual(filtrarSalas(lista,cat,undefined,{...padrao,busca:"ab3k"}).map(s=>s.codigo),["AB3K"]);
 assert.equal(filtrarSalas(lista,cat,undefined,{...padrao,busca:"JK7L"}).length,0);
 assert.equal(filtrarSalas(lista,cat,undefined,{...padrao,busca:"conta@"}).length,0);
 assert.equal(nomePublicoDiretorio("conta@exemplo.invalid"),"Jogador");assert.equal(modoDiretorio("<script>"),null);assert.equal(versaoDiretorio({...a,contrato:null}),"incompativel");
});
