# Jardim das Ruínas
Asset original do hub do Wilddraw. Blender 4.3.2; metros, +Z para cima na fonte. O exportador GLB converte para +Y. Quatro coleções editáveis: terreno, ruínas, troncos e folhagem.

Gere o .blend e o GLB com:

    blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/wilddraw/modelar-jardim.py -- diretorio-de-saida

O navegador carrega o GLB apenas no Jardim. O WebP transparente é um render do mesmo .blend no Blender Cycles com câmera ortográfica e duas luzes de área. O loader mantém o WebP se não houver WebGL ou se o GLB falhar. Sem assets de terceiros nem decodificadores adicionais.

Revisão: 21.891 triângulos, 4 primitivas, GLB de 1.659.120 bytes; WebP de 45.616 bytes. Orçamento: 25.000 triângulos, 2.000.000 bytes, sem URIs externas. Valide a comparação no hub, não apenas no Blender.

## Capítulos 2 e 3

Rode modelar-capitulos.py com o Blender 4.3.2 como no comando acima, acrescentando geada ou eclipse depois do diretório de saída. O script render-capitulos.py recebe o .blend aberto em modo background e salva o WebP ao lado da fonte. Estufas de Geada (8.218 triângulos, 598.588 bytes) usam armação, vidro fosco e aquecimento como leitura visual. Ruínas do Eclipse (12.320 triângulos, 898.844 bytes) usam anel astronômico e monólitos de pedra. Orçamento: 20.000 triângulos e 1,2 MB por maquete, sem dependências externas.

Referência visual de arquitetura envidraçada sob neve: Royal Botanic Gardens, Kew (https://www.kew.org/read-and-watch/what-happens-in-winter-kew). Nenhuma imagem ou ativo externo faz parte dos modelos. As maquetes são do hub; não implementam a física nem os objetivos futuros desses biomas.

## Biomas de conceito 04–20

    blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/wilddraw/modelar-expansao.py -- diretorio-de-saida

Passe um ou mais slugs depois do diretório para refazer modelos específicos. O script produz fontes editáveis, GLBs e fallbacks WebP. São 17 cenários 3D de referência visual, não mapas jogáveis. O hub carrega apenas o bioma selecionado e mantém os três IDs de partida existentes.

A futura geração de fase pertence ao motor: escolher peças e regras do bioma, derivar uma semente de partida e avanço, validar rota, objetivos e entradas, e distribuir a mesma configuração aos jogadores. Não usar a maquete fixa como arena nem incluir os conceitos novos no catálogo jogável antes de validar as regras.

## Teste de geração e critério de aceite

Cada clique usa uma semente nova. O laboratório do hub preserva as malhas, pintura por vértice e materiais do GLB de referência. Agrupa peças por marcos; muda o terreno, a posição dos conjuntos e o traçado das lajes livres. A variação não pode substituir um modelo de referência por formas genéricas para aumentar quantidade. Lotes só avançam após comparar silhueta, materiais, escala, luz, encaixe no terreno e detalhe com a referência aprovada no mesmo enquadramento. O teste estrutural compara a retenção das faces e dos atributos de cor; não substitui o aceite visual.

As primeiras três referências continuam intactas. A revisão de acabamento dos biomas 13–20 é reproduzida pelo módulo acabamento_biomas.py. Até 1,3 MB por GLB de conceito nesta revisão; o aplicativo busca somente o bioma aberto. As variantes visuais não ativam as 17 arenas nem alteram a campanha, salas ou saves.
