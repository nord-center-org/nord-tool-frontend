# Roupas simuladas do avatar

Gera `src/react-app/components/avatar/dadosRoupasSimuladas.ts`. Roda fora do app, uma vez por mudança de molde; o app não chama nada externo.

1. `node --experimental-strip-types exportar-malha-neutra.mts <pasta>/neutro` : corpo neutro e moldes das peças (OBJ, z para cima) com o peso de braço e o ponto de pele de origem de cada vértice.
2. `blender -b -P simular.py -- <pasta>/neutro <peca> cima|baixo <pasta>/sim/<peca>.obj 50 -0.015` (peças de baixo: `50 -0.01`): limpa a malha, subdivide e simula o pano (Cycles/Blender 4.0, colisão com o corpo). `simular-todas.sh` roda tudo.
3. `blender -b -P ao.py -- <pasta>/neutro/corpo.obj <pasta>/sim/<peca>.obj <pasta>/sim/<peca>.ao.txt`: sombra de contato assada por vértice.
4. `node --experimental-strip-types vincular-roupas.mts <pasta> ../../src/react-app/components/avatar/dadosRoupasSimuladas.ts`: prende cada vértice a um triângulo do corpo (baricêntrico + deslocamento no referencial local), para a peça vestir qualquer formato de corpo e pose.

Corpo: MakeHuman (CC0). Blender é só ferramenta de geração; nada dele vai para o app.
