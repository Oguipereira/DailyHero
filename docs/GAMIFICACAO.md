# Gamificação do Daily Hero

Como os jogos funcionam, por que cada regra existe e onde mexer no código.
Público: crianças autistas de 4 a 10 anos. A regra de ouro é **previsível, curto e sem punição**.

Organizado pelas mesmas frentes de um estúdio de jogos: mecânicas, fases, interface, visual, áudio, física, desempenho, testes e assets. A casa aberta (primeira parte da lição) tem a sua própria seção, a 10.

---

## 1. Mecânicas e regras (game design)

Todo jogo segue o mesmo roteiro, para a criança saber o que vem a seguir:

1. **Instrução** curta, escrita e falada (se a narração estiver ligada). Um botão com alto-falante repete a fala.
2. **Rodadas** curtas (de 2 a 5), com pontinhos mostrando quantas faltam.
3. **Resposta**:
   - **Acertou:** o item faz a animação de acerto e aparece "Isso!".
   - **Errou:** "Quase!" e uma pista do que olhar. Nunca vermelho, nunca som de erro, nunca tremor. A criança tenta de novo.
4. **Fim do jogo:** caixa verde e o botão "Terminar jogo". Não existe "jogar de novo" nem modo infinito.

A tela de cima mostra **Agora / Depois** (o jogo atual e o próximo). Antecipar o que vem reduz a ansiedade na troca de atividade.

### O que é medido (automático)

| Medida | Para quê |
|---|---|
| Acerto de primeira | Medida principal dos relatórios |
| **Independente** (acertou de primeira **e sem dica**) | É o que faz o nível subir |
| Tentativas | Quantas vezes tentou até acertar |
| Ajudas | Dica pedida ou dica automática (conta uma vez por rodada) |
| Tempo | Só tendência, não entra em nota |

O código que conta tudo isso fica num lugar só (`usePlacar` em `src/jogos/kit.tsx`), para todos os jogos medirem do mesmo jeito.

---

## 2. Construção de fases (level design)

### Dica com atraso progressivo

É uma técnica clássica de ensino para autismo (*time delay*): no começo a dica vem rápido, para a criança quase não errar. Conforme ela evolui, a dica demora mais e ela passa a responder sozinha.

| Nível | Dica automática aparece depois de |
|---|---|
| 1 | 4 segundos |
| 2 | 7 segundos |
| 3 | 10 segundos |
| 4 | 15 segundos |
| 5 | só se a criança pedir |

O botão "Pedir dica" fica sempre visível. A dica é um **anel dourado** que "respira" em volta da resposta certa.

### Subir e descer de nível

- **Sobe** depois de **2 sessões seguidas** com 80% ou mais das rodadas independentes. Duas seguidas evita subir por sorte num dia bom.
- **Desce na hora** quando acerta de primeira menos de 40% das rodadas. Melhor recuar cedo do que repetir um dia frustrante.
- Fora disso, fica no mesmo nível.
- Vai de 1 a 5. Toda criança começa no 1.

### Escada de cada jogo

| Jogo (módulo) | Nível 1 | Nível 2 | Nível 3 | Nível 4 | Nível 5 |
|---|---|---|---|---|---|
| **Emoções** (socioemocional), 5 rodadas | feliz × triste, cor da pele ajuda | + bravo | sem a cor como pista | + assustado | + calmo, 4 opções |
| **Memória** (cognitivo), 1 rodada por par | 4 cartas, vê todas por 3 s antes | 4 cartas | 6 cartas, vê por 2 s | 6 cartas | 8 cartas |
| **Associação** (cognitivo), 5 rodadas | 2 opções bem diferentes | 3 opções | 3 opções, uma "parecida" (mesmo cômodo) | 4 opções | 4 opções, sem o nome escrito |
| **Ache as diferenças** (cognitivo), 2 cenas | 2×2, 1 diferença | 3×2, 2 diferenças | 3×3, 2 (uma de cor) | 3×3, 3 | 3×3, 4 (duas de cor) |
| **Montar figuras** (motor), 3 figuras | 2 peças, desenho guia forte | 4 peças | 4 peças, guia fraco | 6 peças | 6 peças, quase sem guia |
| **Quebra-cabeça** (motor), 2 figuras | 2 peças, ímã grande | 3 peças | 4 peças | 6 peças | 9 peças, ímã pequeno |
| **Nomear objetos** (linguagem), 5 rodadas | ouve a palavra, 2 figuras | 3 figuras | 4 figuras | 4 do mesmo cômodo | 6 do mesmo cômodo |
| **Organizar o dia** (rotina), 3 rodadas | 2 momentos (acordar e dormir) | 3 momentos | 3 momentos variados | 4 momentos | 5 momentos |

Todos os números ficam em `src/jogos/regras.ts`. Para ajustar, basta mudar ali.

---

## 3. Menus, HUD e interface (UI/UX)

- Toque mínimo de 44 pontos. As cartas e peças são bem maiores.
- Todo botão só com ícone tem `accessibilityLabel`.
- Texto curto e em fonte grande. Crianças de 4 a 6 anos muitas vezes ainda não leem, por isso a instrução também é falada.
- Pontinhos de rodada no topo do jogo. Na casa e na tarefa, o topo é claro com uma **barra verde arredondada** (como no Duolingo); nos jogos ainda são os blocos.
- **Idiomas:** o modo criança fala português, inglês e espanhol (bandeiras na abertura e no Perfil). Textos em `src/i18n/textos.ts`, tarefas e objetos da casa em `src/i18n/catalogo.ts`.
- **Quebra-cabeça:** arrastar ou tocar. A criança pode tocar na peça e depois no lugar, para quem tem dificuldade de arrastar.

## 4. Identidade visual

- Pixel art com contorno escuro e brilho, enviada pelo Guilherme (a escova foi redesenhada no mesmo estilo). Ficam em `assets/sprites/`, em PNG 384×384 com fundo transparente.
- São 29 objetos do dia a dia, os mesmos em todos os jogos. A escova da Memória é a mesma da Associação e do Nomear: ver o mesmo desenho em contextos diferentes ajuda a generalizar.
- 12 objetos têm também uma **versão de outra cor** (maçã verde, carro azul, árvore de outono...), usada nas diferenças "sutis".
- Cores fortes só no que importa. Fundo da lição escuro e calmo nos jogos; claro (branco, estilo Duolingo) na casa, na tarefa, no início e no fim.

### O herói (cartoon, em vetor)

- Desenhado em vetor e **articulado**: cada parte gira na sua articulação (ombro, cotovelo, quadril, pescoço). Arquivo `src/heroi/HeroiVetor.tsx`.
- Cabeça e olhos grandes, pálpebras, sobrancelhas grossas, nariz pequeno, bochechas, mãos de luvinha (aberta quando acena), cabelo com um risco de brilho. A mão tem um contorno suave para aparecer quando passa na frente do rosto.
- **9 expressões**: sorriso, animado, muito feliz, surpreso, concentrado (com a pontinha da língua), orgulhoso, uau, tranquilo e chateado.
- **Ações**: parado (respira, pisca, olha em volta), andar (quica a cada passo), acenar (prepara, levanta o braço com molinha e balança a mão), comemorar (amassa, pula esticado, encolhe as pernas, amassa ao cair) e pose (vai com molinha até a posição do gesto da tarefa).
- O cabelo e a capa balançam um pouco atrasados, como tecido.
- **Meu herói** (`src/app/meu-heroi.tsx`): pele, cabelo (5 cortes), cor do cabelo, camiseta, capa e óculos.
- **Folha do herói** na vitrine: `/vitrine?heroi=1` (vistas, expressões, ações e variações).

### Linguagem de movimento ("animações sólidas")

Cada significado tem **uma** animação, sempre igual. Assim a criança associa o movimento ao que ele quer dizer.

| Significado | Animação | Com "reduzir movimento" |
|---|---|---|
| Acertou | cresce 8% e volta (280 ms) + estrela dourada | só a borda verde e a estrela |
| Quase | inclina 4° e volta devagar (320 ms), borda laranja | só a borda laranja |
| Dica | anel dourado "respirando" (1,2 s por ciclo) | anel parado |
| Peça encaixou | desliza até o lugar, sem quicar (180 ms) | vai direto |

Nada pisca, nada treme e nada é brusco.

## 5. Efeitos e trilhas sonoras (áudio)

- **Desligado por padrão.** A família liga em Perfil, em "Sons suaves nos jogos". Som pode ser aversivo para muitas crianças com TEA.
- Só três sons, curtos e baixos, gerados como ondas senoidais suaves:
  - **toque** ao virar uma carta ou pegar uma peça;
  - **acerto** com duas notas subindo;
  - **fim** com três notas.
- **Não existe som de erro.**
- Sem música de fundo por enquanto (segue "em aberto" em DECISOES.md).
- A narração (voz) é um ajuste separado.

## 6. Física e colisões (quebra-cabeça)

Valores em `FISICA` e no nível de cada jogo, em `src/jogos/regras.ts`:

- **Ímã:** se a peça é solta perto do lugar certo, ela encaixa sozinha. O raio diminui com o nível (de 70 a 36 pontos), porque a coordenação motora fina é justamente o que o jogo treina.
- **Encaixe:** desliza em 180 ms, sem quicar (`overshootClamping`).
- **Soltou longe:** a peça volta para a bandeja em 260 ms. Se caiu num lugar errado, conta como tentativa e aparece o "Quase!".
- A peça cresce de 70% para 100% quando é pega, para ficar claro que está "na mão".

## 7. Otimização (desempenho)

- As imagens são reduzidas para 384×384 e no máximo 96 cores: os 41 arquivos somam cerca de 1,4 MB. São desenhadas com `expo-image`, que guarda em cache.
- Arrastar usa Reanimated no fio de interface (não trava enquanto a peça se move).
- Rodadas geradas uma vez por jogo (`useMemo`), nada recalculado a cada toque.

## 8. Testes e validação

- `npm test` roda os testes automáticos de `src/jogos/*.test.ts` e `src/casa/*.test.ts`:
  - todo objeto tem imagem 384×384 (e versão de outra cor, quando usada) e está registrado;
  - em centenas de sorteios, os geradores nunca repetem opção, sempre incluem a resposta certa e nunca entregam a ordem já resolvida;
  - a regra de subir e descer de nível;
  - casa: toda tarefa tem móvel alcançável andando, no cômodo certo; o caminho nunca atravessa parede; o toque na tela acha o móvel certo; o herói fica atrás da parede baixa quando deve; toda tarefa tem 3 passos animados, dentro do palco.
- `npx tsc --noEmit` antes de todo PR.
- Tela **Vitrine** (Perfil → "Vitrine dos jogos"): mostra todos os desenhos, as animações das 9 tarefas de casa (animadas ou em tirinha) e abre qualquer jogo em qualquer nível, sem gravar nada e sem precisar fazer a lição. No fim, mostra o que teria sido medido e o que aconteceria com o nível.

## 9. Sprites, imagens e áudio (pipeline de assets)

- **Sprites:** PNG com fundo transparente (qualquer tamanho). Para incluir ou trocar:
  1. Coloque os PNGs numa pasta e rode `python scripts/preparar_sprites.py <pasta>`. Ele recorta, centraliza, redimensiona para 384×384, reduz as cores e gera as versões de outra cor.
  2. Registre o nome em `src/jogos/sprites.ts`, `src/jogos/imagens.ts` e `src/jogos/dados.ts` (nome, artigo e cômodo).
  3. Rode `npm test`: o teste avisa se faltar arquivo ou registro.
  4. Confira na Vitrine.
- **Sons:** `assets/sons/*.wav`, mono, 22 kHz, menos de 0,5 s, pico baixo (cerca de −18 dB).
- **Herói:** é desenhado no próprio código, em vetor (`src/heroi/HeroiVetor.tsx`). Não tem imagem para gerar: mudou o desenho, ele muda em todas as telas.
- **Casa:** fica em `scripts/casa3d/`. O modelo é feito com three.js (`www/casa3d.js`) e "fotografado" num navegador sem tela. `python scripts/casa3d/gerar_tudo.py` gera o fundo da casa, uma imagem por móvel e a grade de caminhada, mais `src/casa/casaIso.ts`.

  Mudou um móvel de lugar? Edite `OBJETOS` em `casa3d.js`, rode o script e depois `npm test`. Um móvel novo também precisa do nome em inglês e espanhol em `src/i18n/catalogo.ts` (o teste avisa).
- **Por que a casa é 3D pré-renderizado:** fica com cara de 3D, mas no app são só imagens (WebP, cerca de 1 MB no total). Roda liso em celular simples, não gasta bateria com motor 3D e funciona igual no iPhone, no Android e na web.
- **Vídeos das tarefas:** a animação com o herói e os objetos já é a versão do app. Se um dia entrar vídeo gravado, ele substitui o palco sem mudar a regra (assistir e depois pôr em ordem).

---

## 10. A casa como jogo (tarefas de casa)

A casa é um **jogo de verdade**: uma maquete isométrica em 3D renderizado, numa **ilha flutuante com quintal**, ocupando a tela toda. A câmera acompanha o herói de perto. Nada corre contra o tempo e explorar nunca conta como erro.

### Planta
- Grade de 13×13 quadradinhos:
  - **casa** de 10×10, com o quarto em cima, o banheiro à direita, a sala à esquerda e a cozinha na frente;
  - **quintal** na frente e do lado, com casinha do cachorro, balanço, canteiro de flores, arbusto, caixa de correio, caixa de areia e bola.
- Paredes do fundo altas (janelas e quadros), paredes internas e da frente baixas, para enxergar tudo. Portas entre os cômodos, uma porta da sala para o quintal (com caminho de pedras até o portão) e uma da cozinha para o quintal do lado.
- Árvores atrás da casa, cerquinha branca, sombra embaixo de cada móvel.
- Cada missão acontece num móvel:
  - armário (se arrumar) e cama (arrumar o quarto);
  - pia (dentes), vaso (higiene) e chuveiro (banho);
  - pia da cozinha (mãos) e mesa (comer);
  - caixa de brinquedos (brincar) e sofá (falar com os pais).

### Abertura do jogo
- No começo da lição, a câmera mostra **a ilha inteira flutuando** e um cartão com **as missões do dia aparecendo uma a uma**. É a sequência visual da rotina: a criança vê o que vem antes de começar.
- Depois de 2 s, a câmera chega no herói, que acena. Tocar em qualquer lugar pula a abertura.
- O cartão é branco, com o herói acenando em cima e o botão verde "Começar". Com "reduzir movimento": sem zoom e o herói parado.

### Como funciona
- **Tocar para andar:** tocar no chão ou num móvel faz o herói andar até lá pelo caminho mais curto, sem atravessar paredes nem móveis (3,2 quadradinhos por segundo). Uma marca branca abre no chão onde ele vai parar. Tocar de novo no meio do caminho muda o rumo sem "teleporte".
- **Câmera:** segue o herói. **Arrastar** a tela olha em volta; quando o herói volta a andar, a câmera volta para ele.
- **Profundidade:** cada móvel, parede baixa e trecho de cerca é uma imagem separada. O herói passa atrás deles como num jogo 3D.
- **Missão de agora:**
  - balão dourado com o desenho dela em cima do móvel;
  - anel dourado no chão (mesmo significado da dica dos jogos);
  - seta dourada na borda da tela quando ela está fora de vista.
- **Topo:** a fileira das missões do dia, com ✓ nas feitas, a de agora em destaque e as próximas apagadinhas.
- **Painel de missão** (cartão branco): "MISSÃO 2 DE 7", o nome, a dica e o botão verde "Ir até lá".
- **Chegada:** o herói pula de alegria, saem estrelas e a tarefa abre.
- **Coisas vivas:** nuvens passando, "z" do gato dormindo no sofá, poeirinha dos passos, o herói "respirando" quando está parado.
- **Explorar:** tocar em qualquer móvel faz ele dar um pulinho; o herói vai até lá e o app mostra e fala o nome. As missões de depois dizem "depois"; as feitas, "Já fez!".
- **Dica do caminho:** 6 s parado sem ir à missão, aparecem pontinhos dourados até ela.
- **Acessibilidade:** o botão "Ir até lá" faz o caminho sem tocar na casa. A casa tem descrição falada.
- **Reduzir movimento:** o herói aparece direto no destino; nada pulsa, flutua ou passa no céu.

### Telas com animação
- **Boas-vindas** (depois do cadastro): o **logo se monta**. As peças do anel voam e se encaixam, o arco entra girando, a estrela cai girando, quica e solta faíscas, brilhos piscam, e depois o logo fica flutuando. É vetor (nítido em qualquer tela); com "reduzir movimento", aparece parado.
- **Início da criança:** céu claro, o herói da criança acenando num morrinho verde, o cartão dos dias seguidos e o PLAY verde.
- **Fim da lição:** confete calmo (uma vez só), o herói comemorando e depois acenando, a estrela do dia entrando na semana e as carinhas de "Como você se sentiu hoje?".
- **Dias seguidos:** estrela laranja com o número embaixo e a semana em bolinhas (laranja com ✓ = feito, anel "respirando" = hoje).

### A tarefa (assistir e pôr em ordem)
- Cada tarefa tem **3 passos animados** com o herói e os objetos do app (`src/casa/coreografias.ts`). Cada passo tem **um gesto que sempre se repete igual**: a escova esfrega na boca, o copo inclina, a camiseta voa para a gaveta, a colher vai do prato à boca devagar, a água gira no vaso.
- Cada passo dura 2,6 s (o gesto acontece e fica um pouco parado), com o número e o nome do passo. O botão azul de som lê os passos de novo.
- **Pôr em ordem:** os cartões têm o **desenho do passo** e o nome (dá para fazer sem saber ler). O lugar da vez fica azul. Ao acertar, o cartão encaixa com uma molinha e fica verde com ✓.
- **Errou:** uma faixa amarela calma aparece acima dos cartões ("Quase! O que o herói fez primeiro?") com o botão de ver de novo, e o cartão certo brilha de leve em azul. Nada treme, nada fica vermelho.
- **Acertou tudo:** painel verde embaixo, com o herói comemorando e o botão "Continuar".
- Detalhes que ajudam a associar: no "Vestir" a camiseta verde vai para o corpo e o herói passa a usar a camiseta verde; no "Se comunicar" aparece um adulto (o mesmo desenho, maior e sem capa) e um coração entre os dois.
- **Reduzir movimento:** a animação vira uma **tirinha parada de 3 quadros** (como uma sequência visual de rotina), com o número e o nome de cada passo.

### Onde mexer
- `scripts/casa3d/www/casa3d.js`: a planta (móveis, portas, onde o herói para em cada tarefa).
- `src/casa/mundo.ts`: caminho, toque na tela, quem fica na frente de quem (puro, com testes).
- `src/casa/JogoCasa.tsx`: o jogo da casa: câmera, toque e arrasto, caminhada, abertura, missões, balões, efeitos.
- `src/components/LogoAnimado.tsx`: a animação do logo nas boas-vindas.
- `src/heroi/HeroiVetor.tsx`, `src/heroi/aparencia.ts` e `src/heroi/objetos.tsx`: o herói, as opções de aparência e os objetos que ele segura.
- `src/components/Ofensiva.tsx`: dias seguidos.
- `src/app/licao/tarefa.tsx`: a tela da tarefa.
- `src/i18n/`: idiomas (textos, tarefas traduzidas, objetos da casa).
- `src/casa/coreografias.ts` e `src/casa/CenaTarefa.tsx`: os passos animados de cada tarefa.
- Tempos (velocidade, dica de 6 s, duração do passo) ficam no topo de cada arquivo, com o porquê.
