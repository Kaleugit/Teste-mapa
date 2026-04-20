# Low-Poly 3D Village

Mapa 3D low-poly com visual cozy e cinematografico. Geometria facetada com flat shading, iluminacao real, sombras suaves e paleta quente. Tudo gerado por codigo em Three.js — sem assets externos.

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Engine | Three.js r165 (CDN via importmap) |
| Linguagem | JavaScript vanilla (ES Modules) |
| Servidor | `npx serve .` |
| Renderizacao | WebGL via EffectComposer + FXAA |
| Iluminacao | AmbientLight + DirectionalLight (sombras PCFSoft 2048x2048) + HemisphereLight + PointLights |
| Camera | OrthographicCamera isometrica (45deg/35.26deg) |
| Pathfinding | A* com heuristica Manhattan |
| UI | HTML/CSS overlay (fade, notificacoes) |

## Como rodar

```bash
npx serve .
```

Abre `http://localhost:3000` no browser.

## Arquitetura (3.049 linhas, 4 arquivos)

```
index.html (58 linhas)
|-- Importmap Three.js + CSS + DOM overlays
'-- Carrega game.js como modulo

game.js (1.052 linhas)
|-- Cena, camera, renderer, pos-processamento
|-- Personagem (criacao + animacao)
|-- Input (raycaster click-to-move)
|-- Veiculos (moto + caminhonete)
|-- Pesca (maquina de estados)
|-- Particulas (fumaca + splash)
|-- Transicoes de cena (vila <-> interior)
'-- Loop de animacao (animate)

world.js (1.842 linhas)
|-- Mapa 20x20 hardcoded (11 tile types)
|-- Criacao procedural de todos os objetos 3D
|-- Casa detalhada + garagem
|-- Veiculos (moto + caminhonete)
|-- Agua unificada + decoracoes (lirios, juncos, pedras)
|-- Interior da casa (10x8, 3 comodos, mobilia)
'-- Funcoes utilitarias (isWaterTile, findFishingSpot)

pathfinding.js (97 linhas)
'-- A* grid XZ com 4 direcoes
```

## Variaveis de Estado Globais (game.js)

### Cena e Renderizacao

| Variavel | Tipo | Descricao |
|----------|------|-----------|
| `scene` | Scene | Cena raiz do Three.js |
| `camera` | OrthographicCamera | Camera isometrica |
| `renderer` | WebGLRenderer | Renderizador com sombras |
| `composer` | EffectComposer | Pipeline FXAA |
| `villageGroup` | Group | Container da vila (toggle visible) |
| `interiorGroup` | Group | Container do interior (toggle visible) |
| `currentScene` | `'village'` \| `'interior'` | Cena ativa |
| `transitioning` | boolean | Bloqueia input durante fade |
| `zoomLevel` | number | Zoom atual (3-25, default 12) |

### Iluminacao

| Variavel | Intensidade | Onde |
|----------|------------|------|
| `ambientLight` | 2.0 (vila) / 1.5 (interior) | Global |
| `sun` | 2.5 | Apenas vila |
| `hemiLight` | 1.0 | Apenas vila |
| `interiorLight` | 4.0 | Apenas interior |

### Personagem e Movimento

| Variavel | Tipo | Descricao |
|----------|------|-----------|
| `character` | Group | Mesh do personagem (30+ partes) |
| `currentPath` | `{x,z}[]` | Waypoints do A* |
| `pathIndex` | number | Proximo waypoint |
| `isMoving` | boolean | Em movimento |
| `cameraTarget` | Vector3 | Alvo da camera (lerp suave) |
| `WALK_SPEED` | 3 | Tiles/s a pe |

### Veiculos

| Variavel | Tipo | Descricao |
|----------|------|-----------|
| `riding` | `false` \| `'moto'` \| `'truck'` | Estado de montaria |
| `motoMesh` / `truckMesh` | Group | Meshes moveis |
| `motoWorldPos` / `truckWorldPos` | `{x,z}` | Posicao atual do veiculo |
| `MOTO_SPEED` | 5 | Tiles/s na moto |
| `TRUCK_SPEED` | 4 | Tiles/s na caminhonete |

### Pesca

| Variavel | Tipo | Descricao |
|----------|------|-----------|
| `fishingState` | `'idle'` > `'walking'` > `'casting'` > `'waiting'` > `'bite'` > `'caught'` | Maquina de estados |
| `fishingTarget` | `{waterX, waterZ, spotX, spotZ}` | Tile agua + spot margem |
| `fishingTimer` | number | Timer do estado atual |
| `rodGroup` | Group | Vara de pesca (visivel quando pescando) |
| `bobberGroup` | Group | Boia vermelha na agua |
| `fishingLine` | Line | Linha da vara ate a boia |
| `FISH_TYPES` | array(7) | Sardinha(30%) ate Lendario(2%) |

### Particulas

| Variavel | Pool | Descricao |
|----------|------|-----------|
| `smokeParticles` | 20 max | Fumaca dos veiculos |
| `splashParticles` | dinamico | Respingos da pesca |

## Tile Types

### Vila (MAP 20x20)

| ID | Nome | Walkable | Objeto 3D |
|----|------|----------|-----------|
| 0 | GRASS | sim | BoxGeometry verde variavel |
| 1 | PATH | sim | Box + pedras cilindricas |
| 2 | WATER | nao | PlaneGeometry unificada + lirios + juncos |
| 3 | TREE | nao | Tronco cilindrico + 2-3 copas conicas |
| 4 | HOUSE | nao | Casa elaborada + garagem |
| 5 | STONE | nao | Dodecaedros cinza |
| 6 | FLOWER | sim | Hastes + icosaedros coloridos |
| 7 | BUSH | nao | Icosaedros verdes achatados |
| 8 | HILL | nao | Cones de 4-6 faces |
| 9 | HOUSE_WALL | nao | Grama (mesh da casa cobre) |
| 10 | HOUSE_DOOR | sim | Grama + tapete marrom |

### Interior (INTERIOR_MAP 10x8)

| ID | Nome | Walkable | Visual |
|----|------|----------|--------|
| 0 | WALL | nao | Bloco 0.5h com rodape |
| 1 | FLOOR | sim | Madeira com linhas de tabua |
| 2 | KITCHEN | sim | Azulejo com rejunte |
| 3 | BATHROOM | sim | Azulejo branco com rejunte |
| 4 | EXIT | sim | Madeira escura (porta) |

## Todas as Funcoes

### game.js (17 funcoes)

| Funcao | Descricao |
|--------|-----------|
| `createCharacter()` | Constroi personagem low-poly (sapatos, jeans, camiseta listrada, bone, rosto, relogio) |
| `createHighlight()` | Cria quadrado amarelo pulsante para alvo de movimento |
| `fadeOut()` / `fadeIn()` | Promises de transicao CSS 600ms |
| `hideLegs()` / `showLegs()` | Toggle visibilidade das pernas (montaria) |
| `mountVehicle(type)` | Monta em 'moto' ou 'truck', esconde partes do personagem |
| `dismountVehicle()` | Desmonta, estaciona veiculo, restaura personagem |
| `enterHouse()` / `exitHouse()` | Transicao async fade entre vila e interior |
| `spawnSmoke(wx,wz,dirX,dirZ)` | Emite particula de fumaca de veiculo |
| `updateSmoke(delta)` | Atualiza posicao, escala e opacidade de fumaca |
| `pickFish()` | Seleciona peixe aleatorio por peso de probabilidade |
| `startFishing(waterX,waterZ,spotX,spotZ)` | Inicia estado de pesca |
| `showFishNotification(fish)` | Mostra popup com nome e peso |
| `spawnSplash(wx,wz)` / `updateSplash(delta)` | Particulas de agua |
| `updateCameraFrustum()` | Recalcula projecao ortografica apos zoom |
| `animate()` | Loop principal: movimento, animacao, particulas, camera, render |

### world.js (18 funcoes)

| Funcao | Descricao |
|--------|-----------|
| `seededRandom(seed)` | PRNG deterministico para variacao procedural |
| `simpleNoise(x,z)` | Ruido sinusoidal para altura do terreno |
| `createGrassTile(x,z)` | Tile de grama com cor variavel |
| `createPathTile(x,z)` | Caminho com pedras aleatorias |
| `createDoorTile(x,z)` | Grama + tapete da porta |
| `createWaterGround(x,z)` | Fundo escuro sob a agua |
| `buildWaterSurface(scene)` | Plano unificado com alpha fade + lirios + juncos + pedras |
| `createTree(x,z)` | Arvore com tronco + copas em camadas |
| `createHouse(x,z)` | Casa completa com fundacao, pilares, venezianas, garagem, floreiras |
| `createPickupTruck(x,z)` | Caminhonete detalhada (chassis, rodas, cabine, cacamba, espelhos) |
| `createMotorcycle(x,z)` | Moto detalhada (motor, tanque, escape, freio a disco, corrente) |
| `createStone(x,z)` / `createFlower(x,z)` / `createBush(x,z)` / `createHill(x,z)` | Objetos decorativos |
| `buildWorld(scene)` | Itera MAP e instancia todos os tiles + agua |
| `buildInterior(parent)` | Constroi interior: pisos, paredes, mobilia (sofa, TV, geladeira, vaso, etc.) |
| `getTileHeight(x,z)` | Retorna Y do tile com noise |
| `isWaterTile(tx,tz)` / `findFishingSpot(wx,wz)` | Utilidades para pesca |

### pathfinding.js (3 funcoes)

| Funcao | Descricao |
|--------|-----------|
| `findPath(grid, start, end, walkable)` | A* com 4 direcoes, retorna `{x,z}[]` |
| `heuristic(a, b)` | Distancia Manhattan |
| `reconstructPath(cameFrom, key)` | Reconstroi caminho do mapa de predecessores |

## Fluxo de Interacao

```
Click no mapa
  |-- Agua? -> walk to margem -> cast -> wait -> bite -> CLICK -> peixe!
  |-- Moto/Truck tile? -> walk to -> mount -> move rapido + fumaca
  |-- Door tile? -> walk to -> fade -> interior
  |-- Exit tile (interior)? -> walk to -> fade -> vila
  |-- Proprio tile (montado)? -> dismount
  '-- Tile walkable? -> A* pathfinding -> move suave + animacao

Scroll -> zoom (3-25)
Resize -> recalcula frustum + composer
```

## Maquina de Estados - Pesca

```
idle -> (click agua) -> walking -> casting (0.8s) -> waiting (1.5-5.5s) -> bite (2s limite)
                                                                              |
                                                          click a tempo? -----+---- nao clicou?
                                                              |                       |
                                                           caught                   escapou
                                                        (popup peixe)          (msg "tente de novo")
                                                              |                       |
                                                         click popup               idle
                                                              |
                                                            idle
```

### Peixes disponiveis

| Peixe | Peso | Chance |
|-------|------|--------|
| Sardinha | 0.1-0.3kg | 30% |
| Tilapia | 0.3-0.8kg | 25% |
| Truta | 0.5-1.5kg | 18% |
| Carpa | 1.0-3.0kg | 12% |
| Dourado | 2.0-5.0kg | 8% |
| Peixe-espada | 3.0-8.0kg | 5% |
| Peixe Lendario | 8.0-15.0kg | 2% |

## Maquina de Estados - Veiculos

```
a pe -> (click tile veiculo) -> walk to veiculo -> mount
  ^                                                  |
  |                                    moto: esconde pernas
  |                                    truck: esconde personagem inteiro
  |                                                  |
  |                                    velocidade aumentada + fumaca
  |                                                  |
  '---- (click tile proprio) ---- dismount ----<-----'
            estaciona veiculo na posicao atual
```

## Maquina de Estados - Cenas

```
village (ao ar livre)
    | (personagem chega no HOUSE_DOOR tile)
   [fade out 600ms]
    |
interior (dentro da casa: sala + cozinha + banheiro)
    | (personagem chega no EXIT tile)
   [fade out 600ms]
    |
village (respawn no VILLAGE_SPAWN)
```

Transicoes alteram:
- `villageGroup.visible` / `interiorGroup.visible`
- Luzes (sol e hemisferica off no interior, PointLights on)
- `ambientLight.intensity` (2.0 -> 1.5)
- `zoomLevel` (12 -> 6)
- Mapa de pathfinding (`MAP` -> `INTERIOR_MAP`)

## Estilo Visual

- **Flat shading** em todas as geometrias (MeshLambertMaterial)
- **Paleta quente**: verdes (#6db33f, #4a9e2f), beges (#F0DFC0), vermelhos (#C0392B)
- **Background preto** com mapa iluminado (alto contraste)
- **Sombras suaves** PCFSoft 2048x2048
- **Agua** com ondas multi-camada (4 senos sobrepostos) + transparencia com fade nas bordas
- **Particulas** de fumaca (pool de 20) e splash (dinamico)
- **UI** minimalista: texto monospace com sombra + popup centralizado com borda azul

## Objetos Detalhados

### Casa
Fundacao de pedra, pilares nos cantos, faixas horizontais, telhado piramidal com camadas de telha, porta com paineis e macaneta dourada, janelas com venezianas verdes e peitoril, chamine com tijolos, luminaria de varanda, floreiras com flores, numero da casa, garagem anexa com porta panelada.

### Moto
Frame tubular, bloco do motor com aletas, tanque vermelho com faixa branca, banco com costura, suspensao dianteira cromada, guidao com manoplas e painel de instrumentos, rodas com pneu/aro/cubo/disco de freio, paralamas, escape cromado com silenciador, farol redondo, lanterna traseira, setas, cavalete, placa, pedaleiras, corrente e coroa.

### Caminhonete
Chassis metalico, 4 rodas com cubos cromados e paralamas, capo com grade de 4 barras cromadas, para-choques cromados, cabine com teto e rack, para-brisas com limpadores, vidros laterais e traseiro, macanetas, cacamba com laterais e portao traseiro, farois com lente e seta, lanternas traseiras, espelhos laterais, escape, antena, placa.

### Personagem
Sapatos pretos com sola/biqueira/cadarco, jeans azul com cinto e fivela dourada, camiseta azul com listras e bolso, mangas curtas com bainha, bracos e maos, pescoco, cabeca com rosto (olhos com pupila e brilho, sobrancelhas, nariz, boca, orelhas), bone vermelho com logo e botao, relogio no pulso esquerdo.

### Interior da Casa
**Sala**: Sofa em L com almofadas, mesa de centro com livros e caneca, TV em movel, abajur de chao e mesa com PointLights, estante com livros, tapete com padrao, quadros na parede, planta em vaso.
**Cozinha**: Bancada com queimadores e frigideira, geladeira, mesa com pratos e cadeiras, vaso de ervas, quadro.
**Banheiro**: Vaso sanitario, pia com espelho, toalheiro, tapete, planta.
**Corredor**: Tapete runner, quadro, ganchos, guarda-chuva, planta grande, porta de saida com moldura e macaneta dourada.
