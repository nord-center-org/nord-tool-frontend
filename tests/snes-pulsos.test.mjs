import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarJanelaDePulsosSnes } from '../public/games-player/snes/lake/pulsos.mjs';

const PASSO = 1000 / 60;
function simular(janela, rtt) {
  const retornos = [];
  let quadros = 0;
  for (let i = 0; i < 600; i++) {
    const agora = i * PASSO;
    while (retornos[0] <= agora) {
      retornos.shift();
      janela.confirmar(agora);
      if (i >= 300) quadros++;
    }
    if (janela.vagas(PASSO) > 0) {
      retornos.push(agora + rtt);
      janela.registrar(agora, 1);
    }
  }
  return quadros;
}

test('mantém o ritmo normal e recupera o ritmo mesmo com RTT de 450 ms', () => {
  const antiga = { fila: 0, vagas() { return 18 - this.fila; },
    registrar() { this.fila++; }, confirmar() { this.fila--; } };
  assert.equal(simular(criarJanelaDePulsosSnes(), 110), 300);
  assert.ok(simular(antiga, 450) < 210);
  assert.equal(simular(criarJanelaDePulsosSnes(), 450), 300);
});

test('limita envio sem resposta e reinicia a estimativa na troca de host', () => {
  const janela = criarJanelaDePulsosSnes();
  janela.registrar(0, 18);
  assert.equal(janela.vagas(PASSO), 0);
  janela.confirmar(3000);
  assert.equal(janela.vagas(PASSO, 1), 42);
  janela.registrar(3000, 42);
  assert.equal(janela.vagas(PASSO, 1), 0);
  janela.limpar();
  janela.confirmar(5000);
  assert.equal(janela.vagas(PASSO), 18);
});