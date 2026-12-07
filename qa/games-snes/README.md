# Validação local, sem jogos de terceiros

Rode `python qa/games-snes/gerar-diagnostico.py` em diretório descartável
(ou informe a localização do script por caminho absoluto). O gerador escreve
quatro cartuchos sintéticos originais, não jogáveis como videogames:
LoROM .sfc, LoROM .smc com cabeçalho, HiROM .sfc e LoROM com SRAM.

Sirva a pasta do player localmente, sem sessão autenticada, com a CSP do
`nginx.conf`. Os três primeiros arquivos devem pintar o canvas de azul.
O cartucho com SRAM deve pintar de vermelho no primeiro boot; depois de
**Guardar save**, recarregar a página e abrir o mesmo arquivo deve pintar
de azul e mostrar **Save restaurado**. Um arquivo vazio deve ser recusado.
Use as setas e o direcional na tela; valide também em viewport móvel.
Nenhum arquivo gerado deve ser versionado nem publicado.
