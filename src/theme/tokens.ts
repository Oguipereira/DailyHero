/**
 * Tokens de design do Daily Hero.
 * Tudo aqui vem do canvas de telas (cores do logo, fontes e medidas).
 * Use sempre estes valores em vez de escrever cores soltas nas telas.
 */

export const cores = {
  // Área dos adultos (fundo claro, no mesmo visual do modo criança)
  fundo: '#F7F7F7',
  superficie: '#FFFFFF',
  borda: '#E5E5E5',
  texto: '#3C3C3C',
  textoSuave: '#6F6F6F',

  // Cor principal: azul (escurecido para o texto branco em cima dele passar de 4,5:1)
  primaria: '#0F6AA8',
  primariaEscura: '#0B4F7E',
  primariaClara: '#DDF4FF',

  // Estrela do logo: recompensas, ofensiva e o botão PLAY
  ouro: '#FFB21E',
  ouroClaro: '#FFD83D',
  ouroEscuro: '#E08A00',

  // Lição (modo criança, pixel art)
  licaoFundo: '#1E1B4B',
  licaoSuperficie: '#2E2A66',
  licaoBorda: '#0F0D33',
  licaoTextoSuave: '#C9C6F2',
} as const;

/** Uma cor por módulo de estímulo: fundo claro + cor de texto que passa no contraste. */
export const modulos = {
  hab: { nome: 'Hábitos e rotina', fundo: '#DFF7EF', tinta: '#0D6650' },
  cog: { nome: 'Cognitivo e memória', fundo: '#E1F4FC', tinta: '#0B5878' },
  socio: { nome: 'Socioemocional', fundo: '#F1EAFE', tinta: '#5B2DB8' },
  motor: { nome: 'Motor fino e coordenação', fundo: '#EEF8DC', tinta: '#46650F' },
  ling: { nome: 'Linguagem e comunicação', fundo: '#FFF2D4', tinta: '#8A5000' },
} as const;

export type ModuloId = keyof typeof modulos;

/** Status de um módulo nos relatórios. */
export const status = {
  bem: { rotulo: 'Bem', fundo: '#DFF7EF', tinta: '#0D6650', barra: '#2DBE93' },
  evolucao: { rotulo: 'Em evolução', fundo: '#FFF2D4', tinta: '#8A5000', barra: '#FFB21E' },
  reforco: { rotulo: 'Precisa reforço', fundo: '#FCE6F1', tinta: '#9C1F63', barra: '#D9468F' },
} as const;

/** Nomes das fontes, como foram carregadas no _layout. */
export const fontes = {
  titulo: 'Fredoka_600SemiBold',
  texto: 'Nunito_600SemiBold',
  textoForte: 'Nunito_800ExtraBold',
  pixel: 'PixelifySans_700Bold',
} as const;

export const raio = { pequeno: 12, medio: 18, grande: 24, pilula: 999 } as const;

export const espaco = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 28 } as const;

/** Área mínima de toque (acessibilidade): 44 pontos. */
export const TOQUE_MINIMO = 44;

/**
 * Cores dos desenhos em pixel art montados no código (casa aberta e cenas das tarefas).
 * As cores dos PNGs ficam nas próprias imagens; aqui só o que é desenhado com retângulos.
 */
export const arte = {
  contorno: '#2A2550',
  madeira: '#C98A4B',
  madeiraEscura: '#8A5530',
  louca: '#FFFFFF',
  loucaSombra: '#C9C9DE',
  agua: '#5CC8F2',
  aguaClara: '#9ED8F2',
  espuma: '#E9F7FD',
  lencol: '#F4F1FF',
  lencolDobra: '#D9D2F7',
  metal: '#B4B8D0',
  metalEscuro: '#7A7FA0',
  coracao: '#FF6FA8',
  camisaAdulto: '#2DBE93',
  camisaAdultoSombra: '#1E9C78',
  ok: '#2DBE93',
  brilhoOuro: 'rgba(255,216,61,0.18)',
  ceuAlto: '#8FD3F7',
  ceuBaixo: '#E4F5FF',
  vidroEscuro: 'rgba(30,27,75,0.72)',
  fundoQuarto: '#EFE7FE',
  fundoBanheiro: '#DDF3FB',
  fundoSala: '#FBEFD9',
  fundoCozinha: '#FFF4D6',
  chaoQuarto: '#E8C391',
  chaoBanheiro: '#BFE3F2',
  chaoSala: '#F0D3A4',
  chaoCozinha: '#FFE0A0',
} as const;

/**
 * Paleta do visual novo (inspirada no Duolingo): cores vivas e chapadas, cada uma com um tom mais escuro
 * para a "sombra" dos botões e dos desenhos. Usada no herói, nas tarefas, na casa e nas telas da criança.
 */
export const duo = {
  verde: '#58CC02',
  verdeEscuro: '#46A302',
  verdeClaro: '#D7FFB8',
  /** Texto em cima do verde (contraste 4,9:1; branco no verde ficaria 2:1). */
  verdeTinta: '#1F4A00',
  verdeTexto: '#2E7D0B',
  azul: '#1CB0F6',
  azulEscuro: '#1899D6',
  azulTinta: '#0B3954',
  vermelho: '#FF4B4B',
  vermelhoEscuro: '#EA2B2B',
  amarelo: '#FFC800',
  amareloEscuro: '#E0A800',
  amareloClaro: '#FFF5D1',
  amareloTexto: '#8A5A00',
  laranja: '#FF9600',
  laranjaEscuro: '#E08200',
  laranjaTinta: '#4A2A00',
  roxo: '#CE82FF',
  roxoEscuro: '#A568CC',
  anil: '#7B5CF0',
  anilEscuro: '#5B3DD0',
  azulClaro: '#DDF4FF',
  rosa: '#FF86D0',
  rosaEscuro: '#E060B0',
  tinta: '#3C3C3C',
  tintaSuave: '#6F6F6F',
  cinza: '#E5E5E5',
  cinzaEscuro: '#AFAFAF',
  neve: '#F7F7F7',
  branco: '#FFFFFF',
  pele1: '#FFE0C7',
  pele2: '#F5C9A3',
  pele3: '#E0A878',
  pele4: '#C58556',
  pele5: '#8D5A35',
  pele6: '#5E3A22',
  cabeloPreto: '#2B2320',
  cabeloCastanho: '#6B4226',
  cabeloRuivo: '#D2602A',
  cabeloLoiro: '#F0C14B',
  cabeloAzul: '#3B6FE0',
  madeira: '#C98A4B',
  madeiraClara: '#DDA367',
  madeiraEscura: '#A66C35',
  madeiraFunda: '#8F6038',
  cama: '#B98457',
  agua: '#7FD3FF',
  aguaClara: '#BDEBFF',
  aguaBolha: '#EAF8FF',
  aguaBorda: '#9EDCF7',
  vidro: '#CFF3FF',
  vidroClaro: '#E8FAFF',
  sombraChapada: 'rgba(0,0,0,0.12)',
  paredeBanheiro: '#DDF4FF',
  azulejo: '#C9ECFC',
  chaoBanheiro: '#AEE0F5',
  paredeQuarto: '#EFE7FF',
  chaoQuarto: '#E8C391',
  paredeSala: '#FFF0DD',
  chaoSala: '#F0D3A4',
  paredeCozinha: '#FFF6D6',
  azulejoCozinha: '#FFE8A8',
  chaoCozinha: '#FFDF8F',
  janela: '#BDEBFF',
  calca: '#2B4C9C',
  sapato: '#4B4B4B',
  bochecha: '#FF9CB0',
  boca: '#B8433F',
  bocaFundo: '#8E2C33',
  // bandeiras (seletor de idioma)
  bandeiraVerdeBR: '#009C3B',
  bandeiraAmareloBR: '#FFDF00',
  bandeiraAzulBR: '#002776',
  bandeiraVermelhoUS: '#B22234',
  bandeiraAzulUS: '#3C3B6E',
  bandeiraVermelhoES: '#C60B1E',
  bandeiraAmareloES: '#FFC400',
  lingua: '#FF8C9C',
} as const;
