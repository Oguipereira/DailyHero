# Decisões de produto

Registro das decisões já tomadas. Quando algo mudar, atualize aqui e anote a data.

## Estrutura do app (14/10)

- O app tem dois mundos: o **modo criança**, onde o app abre e só tem o PLAY e a lição, e a **área dos adultos**, atrás de um **PIN de 4 números**.
- A área dos adultos tem 5 abas: Início, Jogos, Relatórios, Falar (PECS) e Perfil.
- A lição diária tranca a tela. Para sair antes do fim, é preciso **segurar o X por 3 segundos**.
- Sem mascote por enquanto. O herói da lição é a própria criança.
- A lição é curta de propósito, como uma "lição de casa", para não viciar. No fim, gera o relatório e soma a ofensiva (dias seguidos).

## Lição diária (14/10)

1. **Tasks obrigatórias (casa):** os hábitos escolhidos e ordenados pelos pais. Cada tarefa é um **estímulo dentro do jogo**, não a ação real: a criança assiste a uma animação ou vídeo curto da ação (modelação por vídeo) e depois faz uma interação simples, como pôr os passos em ordem.
2. **Trilha de estímulos:** os jogos que o profissional escolhe (3 por dia no padrão), com rodadas curtas.

Desde 26/12 são 8 jogos, todos com 5 níveis. A escada completa de cada um está em `docs/GAMIFICACAO.md`.

| Jogo | Módulo |
|---|---|
| Emoções | Socioemocional |
| Memória | Cognitivo e memória |
| O que combina? (associação) | Cognitivo e memória |
| Ache as diferenças | Cognitivo e memória |
| Montar figuras | Motor fino e coordenação |
| Quebra-cabeça (arrastar) | Motor fino e coordenação |
| Nomear objetos | Linguagem e comunicação |
| Organizar o dia | Hábitos e rotina |

## O que medir em cada atividade (14/10)

Tudo automático:

- **Acerto de primeira:** medida principal.
- **Tentativas** até acertar.
- **Ajuda:** dica pedida ou dica automática depois de um tempo parado.
- **Tempo de resposta:** só como tendência. Não entra na nota.
- **Pausas e saídas.**
- **Como se sentiu:** no fim da lição, a criança escolhe entre 3 carinhas. Nada de câmera.

O status de cada módulo (bem / em evolução / precisa reforço) compara **a criança com ela mesma** ao longo das semanas, nunca com outras crianças. Os limites das faixas são ajustáveis pelo profissional. Valores provisórios: 70% ou mais de acerto de primeira = bem; de 40% a 69% = em evolução; abaixo de 40% = precisa reforço.

## Pais e profissionais (14/10)

- Cada pessoa tem o **próprio login**.
- O vínculo profissional ↔ criança pode começar pelos dois lados: o pai convida por e-mail, ou o profissional gera um **código de vínculo** que o pai aprova.
- A aprovação é **tudo ou nada**: o pai vê a lista fixa do que o profissional acessa e aprova ou recusa. Ele pode remover o profissional no Perfil, mas nunca bloqueia partes.
- As escolhas finas ficam com o profissional: quais jogos entram na trilha, quantos por dia e quais observações ficam visíveis para a família.
- Um profissional pode acompanhar **várias crianças** na mesma conta.
- Dados de saúde de criança são sensíveis (LGPD): sempre com autorização do responsável.

## Segurança e dados (14/10)

- **PIN** de 4 números criado no cadastro, guardado só como resumo criptográfico no cofre do celular. Bloqueia sequências fáceis (1234, 0000). 3 erros travam o teclado por 30 s. "Esqueci o PIN" exige a senha da conta.
- O app funciona **sem internet**: tudo fica no celular e sobe para a nuvem quando der.
- No banco, as **regras de acesso** ficam no próprio Supabase (não só no app): o profissional só lê crianças com vínculo aprovado e só mexe na trilha.
- Pedimos **só o necessário** no cadastro (o CPF saiu: não é usado para nada).
- A família pode **apagar todos os dados** do celular no Perfil.

## Nível dos jogos (14/10, revisto em 26/12)

- Vai de 1 a **5** (antes era de 1 a 3: degraus menores deixam a progressão mais suave).
- Começa no nível 1.
- **Sobe** depois de **2 sessões seguidas** com 80% ou mais das rodadas **independentes** (acertou de primeira e sem dica). Antes bastava uma sessão; com duas, a criança não sobe por sorte num dia bom.
- **Desce na hora** quando acerta de primeira menos de 40%.
- **Dica com atraso progressivo:** aparece sozinha depois de 4, 7, 10 e 15 segundos (níveis 1 a 4); no nível 5, só se pedir.
- Os relatórios continuam usando **% de acertos de primeira** e comparam a criança só com ela mesma.
- Alerta de reforço quando um módulo cai 15 pontos ou mais nos últimos 3 dias.

## Animações, sons e desenhos dos jogos (26/12)

- **Uma animação para cada significado, sempre igual:** acerto = cresce e volta com uma estrela; quase = inclina de leve; dica = anel dourado "respirando". Nada pisca nem treme. Com "reduzir movimento", só mudam as cores.
- **Erro não pune:** sem vermelho, sem som de erro. "Quase!" e uma pista do que olhar.
- **Sons suaves opcionais**, desligados por padrão (Perfil → "Sons suaves nos jogos"). Só três sons: toque, acerto e fim. Música de fundo segue em aberto.
- A **narração** (voz) lê a instrução de cada jogo; um botão de alto-falante repete. No Nomear objetos, o app também fala o nome do que a criança tocou.
- **Desenhos:** os 29 objetos em pixel art enviados pelo Guilherme (a escova foi redesenhada no mesmo estilo). Os mesmos objetos aparecem em todos os jogos.
- **Agora / Depois:** o topo do jogo mostra qual vem a seguir.
- **Vitrine** na área dos adultos (Perfil): abre qualquer jogo em qualquer nível, sem gravar nada.

## Casa aberta e animação das tarefas (26/12)

- A casa virou um **mundo aberto pequeno**: a criança toca no chão ou num objeto e o herói anda até lá, desviando dos móveis. A tarefa de agora tem o anel dourado (o mesmo da dica dos jogos); chegando nela, a tarefa abre. (Em 27/12 a casa passou a ser isométrica; ver abaixo.)
- **Explorar não conta como erro** e não entra no relatório: tocar em outros objetos mostra e fala o nome. As tarefas de depois dizem "depois"; as feitas, "Já fez!".
- Depois de 6 s sem ir à tarefa, aparece o **caminho pontilhado** até ela. O botão "Ir até lá" faz o caminho sozinho.
- A **planta da casa** foi definida: quarto e banheiro em cima, sala e cozinha embaixo, cada tarefa no móvel dela (pode mudar: o desenho e a grade saem do mesmo script).
- As tarefas mostram **3 passos animados com o herói e os objetos do app**, sempre o mesmo gesto para cada passo. Com "reduzir movimento", viram uma tirinha parada de 3 quadros.
- O **herói novo** (16×20, anda nas 4 direções) aparece também na tela inicial da criança e no fim da lição: é sempre o mesmo personagem.

## Casa isométrica e telas em 3D (27/12)

- A casa da lição virou uma **maquete isométrica** (vista na diagonal, parece 3D), no lugar da planta vista de cima. O jogo continua 2D por dentro: é uma imagem renderizada em 3D com o herói andando por cima.
- O **herói ganhou uma versão 3D "de blocos"**, com as mesmas cores (cabelo castanho, camiseta azul com estrela, capa laranja). Ele anda nas 4 direções e pula de alegria ao chegar na tarefa.
- O **3D é pré-renderizado**: o app mostra imagens e animações leves (WebP), sem motor 3D. Assim roda liso em qualquer celular e não gasta bateria.
- Telas com animação 3D: **início da criança** (herói acenando) e **fim da lição** (herói pulando com estrelas). Os relatórios continuam como estão. (As boas-vindas tiveram a casinha 3D por um dia; em 27/12 voltaram a ter o logo, agora animado.)
- **Dias seguidos** em estrelas 3D, com "1 dia seguido" no singular e um convite quando ainda é zero.
- Na casa, só aparecem o balão da tarefa de **agora**, o da **próxima** e o ✓ das feitas (antes apareciam todas e ficava confuso).
- As cenas dos 3 passos de cada tarefa continuam com o herói em pixel art (próximo passo possível: refazer em 3D).

## Casa como jogo, abertura do jogo e logo animado (27/12)

- A casa deixou de ser "uma imagem com um cartão embaixo" e virou **tela de jogo**: ilha flutuante com quintal, céu com nuvens, câmera que segue o herói de perto, arrastar para olhar em volta e painel de missão no estilo de jogo.
- As tarefas de casa são chamadas de **missões** na tela da criança. O topo mostra a fileira das missões do dia.
- **Abertura do jogo** no começo da lição: a ilha inteira e as missões do dia aparecendo uma a uma, depois a câmera chega no herói. É aqui que entra o "3D da iniciação": é a casa 3D sendo apresentada, não uma tela do aplicativo.
- **Boas-vindas** (primeira tela depois do cadastro): volta o **logo do Daily Hero**, agora com animação (as peças se encaixam, a estrela cai e brilha). Nada de maquete nessa tela.
- O herói ganhou mais vida: respira parado, levanta poeirinha ao andar, acena na abertura, pula com estrelas ao chegar na missão.
- Tudo continua respeitando "reduzir movimento" e sem sons ou efeitos bruscos.

## Visual Duolingo: herói em vetor e cartoon (27/12)

- Saiu o pixel art e o 3D pré-renderizado do herói. O herói agora é **desenhado em vetor e articulado** (ombro, cotovelo, quadril, pescoço), como os personagens do Duolingo. Assim ele faz qualquer gesto das tarefas e fica nítido em qualquer tela.
- **Estilo cartoon**: cabeça e olhos grandes, pálpebras, sobrancelhas que mostram a emoção, nariz, boca com dentes e língua, mãos de luvinha, cabelo com brilho. 9 expressões (sorriso, animado, muito feliz, surpreso, concentrado, orgulhoso, uau, tranquilo, chateado).
- **Animações de desenho animado**: o corpo amassa antes de pular e estica no ar; acena com a mão aberta; olha em volta e às vezes pisca duas vezes. O cabelo e a capa balançam um pouco atrasados. Com "reduzir movimento", fica parado na pose.
- No pulo de comemorar, os braços abrem em "V": com a cabeça grande, braço reto para cima ficaria escondido atrás dela.
- **Meu herói**: a criança escolhe pele, cabelo, cor do cabelo, camiseta, capa e óculos. O mesmo herói aparece em todas as telas.
- **Folha do herói** na vitrine (/vitrine?heroi=1), para aprovar o estilo antes de mexer nas telas.
- As 27 cenas das tarefas (9 tarefas × 3 passos) foram refeitas com o herói em vetor segurando os objetos.
- **Tarefa**: tela clara; os cartões de pôr em ordem têm o **desenho do passo** (dá para fazer sem saber ler). Errou: aparece uma dica calma acima dos cartões e o cartão certo brilha de leve. Acertou tudo: painel verde embaixo, com o herói comemorando.
- O topo da lição (casa e tarefa) ficou claro, com a barra de progresso verde. Os 8 jogos continuam no visual escuro até a rodada deles.

## Idiomas (27/12)

- O modo criança fala **português, inglês e espanhol**. A escolha fica nas **bandeiras** da abertura do app e no Perfil.
- A bandeira vem sempre junto do nome do idioma, porque bandeira é de país e não de língua. Espanhol usa a bandeira da Espanha e a voz da Espanha (dá para trocar para a América Latina depois).
- Já traduzido: abertura, início da criança, dias seguidos, casa, tarefas (nome, dica e passos), fim da lição, Meu herói, pausa e respiração. A narração fala na língua escolhida.
- Ainda em português: os 8 jogos (com a voz em português, para não ficar uma voz em inglês lendo texto em português) e a área dos adultos. Entram na rodada dos jogos.

## Área dos pais e do profissional: visual novo e análises (27/12)

- As duas áreas passaram para o mesmo visual do modo criança: cartões com borda gordinha, títulos arredondados, botão principal verde, azul como cor de destaque.
- **Contraste:** texto branco em verde ou azul claro não passa de 4,5:1. Os botões verdes, azuis e laranjas (inclusive o PLAY) agora têm o texto num tom bem escuro da mesma cor. O azul de destaque da área dos adultos foi escurecido (#0F6AA8) para o texto branco em cima dele passar.
- **Análises novas no relatório** (família e profissional veem as mesmas):
  - **Independência:** % das atividades feitas sem nenhuma ajuda, semana a semana (4 semanas).
  - **Como se sentiu × desempenho:** acerto médio nos dias "bem", "mais ou menos" e "chateado". Só aparece com 2 dias ou mais de cada, e sempre como pista para a sessão, nunca como regra.
  - **Missões de casa:** da que mais precisa de apoio para a mais fácil (% de primeira, ajudas por vez, tempo).
- **Relatório em PDF** para levar ao terapeuta: no celular, abre o compartilhar; no navegador, abre a janela de imprimir com "Salvar como PDF". Diz no rodapé que não é diagnóstico.
- O exemplo do relatório ganhou 4 semanas de dados, uma marca por missão de casa, ajuda diminuindo com o tempo e dias "chateado" mais difíceis, para dar para ver todas as análises.
- Corrigidos: "Tasks obrigatórias" virou "Missões em casa"; "1 tarefas" virou "1 tarefa".

## Jogos no visual novo e traduzidos (28/12)

- Os 8 jogos usam o mesmo visual claro da tela de tarefa: fundo branco, instrução em Fredoka, botão de ouvir azul, cartas brancas com faixa embaixo, "Quase" em laranja-claro, "Isso mesmo" em verde-claro e dica em amarelo-claro com anel azul. Nunca vermelho.
- Os desenhos dos objetos continuam em pixel art por enquanto.
- Todas as frases dos jogos (escritas e faladas) ficam em `src/jogos/textos.ts`, em português, inglês e espanhol. Os jogos pedem a frase pronta, então a gramática de cada idioma (artigos e gênero) fica num lugar só. Os testes conferem que nada ficou sem tradução.
- Espanhol da Espanha nas palavras (plátano, calcetín), igual à voz es-ES.

## Excluir conta e app instalável (28/12)

- **Excluir conta** fica no Perfil dos pais e no fim do painel do profissional, nunca no modo criança. As duas lojas exigem isso em apps com cadastro.
- São dois toques: o primeiro explica o que será apagado e avisa que não dá para desfazer; o segundo exclui.
- Na nuvem, a função `excluir_minha_conta` apaga só a conta de quem está logado. As tabelas usam "on delete cascade", então vão junto a criança, as atividades, os vínculos e as observações. Da conta de um profissional saem os vínculos e as observações que ele escreveu; os dados da criança continuam com a família.
- Identificador do app nas lojas: `br.com.dailyhero.app` (não muda depois de publicado). Só celular por enquanto, sem iPad.
- As telas de teste do Perfil só aparecem no modo de desenvolvimento.
- **Consentimento no cadastro da família:** uma caixa em destaque ("Sou mãe, pai ou responsável legal… autorizo…") precisa ser marcada para enviar. A LGPD pede consentimento específico de um dos pais para dados de crianças e de saúde (arts. 11 e 14). O profissional tem a caixa dele, com o compromisso de sigilo.
- Termos de Uso e Política de Privacidade abrem as páginas do site (`dailyhero.com.br/termos/` e `/privacidade/`), no login, nos cadastros e no Perfil.

## Preciso de pausa (15/10)

- A pausa fica **dentro da lição**: um botão "pausa" sempre visível no topo, ao lado do progresso.
- Abre a respiração guiada (o círculo cresce e diminui, 4 s cada) e volta exatamente de onde parou, sem perder nada.
- É diferente do X de sair, que pede para segurar e serve para encerrar a lição.
- No Início da família, o atalho virou "Relatório de hoje". O "Quero falar" continua lá, porque o pai usa com a criança fora do jogo.

## Em aberto

- Conferir ou não o número do conselho do profissional (hoje é só digitado).
- Música de fundo na lição.
- Mostrar ao profissional o nível atual de cada jogo (hoje fica só no app da criança e na nuvem).
- Vídeo gravado das tarefas (hoje é a animação com o herói; se entrar vídeo, ele substitui o palco).
- Mais objetos para explorar na casa.
- Traduzir a área dos adultos.
- Trocar as cores soltas que ainda sobraram em algumas telas dos adultos (falar, painel do profissional) por tokens.
- Espanhol da Espanha ou da América Latina (voz e palavras).
