/**
 * Textos dos 8 jogos em português, inglês e espanhol (falados e escritos).
 * Arquivo puro (sem React), para os testes. Os jogos pedem as frases prontas por aqui,
 * assim a gramática de cada idioma (artigos, gênero) fica num lugar só.
 */
import type { JogoId } from '@/data/catalogo';
import type { Idioma } from '@/i18n/idiomas';

import { OBJETOS, comArtigo, type Categoria } from './dados';
import type { SpriteId } from './sprites';

export type EmocaoId = 'feliz' | 'triste' | 'bravo' | 'assustado' | 'calmo';

type Genero = 'm' | 'f';
const NOMES_EN: Record<SpriteId, string> = {
  escova: 'toothbrush', pasta: 'toothpaste', sabonete: 'soap', toalha: 'towel', chuveiro: 'shower',
  prato: 'plate', colher: 'spoon', copo: 'glass', maca: 'apple', banana: 'banana', xicara: 'mug',
  cama: 'bed', travesseiro: 'pillow', meia: 'sock', sapato: 'shoe', camiseta: 'T-shirt',
  bola: 'ball', carrinho: 'toy car', livro: 'book', lapis: 'pencil', mochila: 'backpack',
  sol: 'sun', lua: 'moon', flor: 'flower', arvore: 'tree', casa: 'house',
  gato: 'cat', cachorro: 'dog', peixe: 'fish',
};
const NOMES_ES: Record<SpriteId, [string, Genero]> = {
  escova: ['cepillo', 'm'], pasta: ['pasta de dientes', 'f'], sabonete: ['jabón', 'm'], toalha: ['toalla', 'f'], chuveiro: ['ducha', 'f'],
  prato: ['plato', 'm'], colher: ['cuchara', 'f'], copo: ['vaso', 'm'], maca: ['manzana', 'f'], banana: ['plátano', 'm'], xicara: ['taza', 'f'],
  cama: ['cama', 'f'], travesseiro: ['almohada', 'f'], meia: ['calcetín', 'm'], sapato: ['zapato', 'm'], camiseta: ['camiseta', 'f'],
  bola: ['pelota', 'f'], carrinho: ['cochecito', 'm'], livro: ['libro', 'm'], lapis: ['lápiz', 'm'], mochila: ['mochila', 'f'],
  sol: ['sol', 'm'], lua: ['luna', 'f'], flor: ['flor', 'f'], arvore: ['árbol', 'm'], casa: ['casa', 'f'],
  gato: ['gato', 'm'], cachorro: ['perro', 'm'], peixe: ['pez', 'm'],
};

const NOMES_JOGO: Record<JogoId, Record<Idioma, string>> = {
  emocoes: { pt: 'Emoções', en: 'Emotions', es: 'Emociones' },
  memoria: { pt: 'Memória', en: 'Memory', es: 'Memoria' },
  associacao: { pt: 'Associação', en: 'Matching', es: 'Asociar' },
  erros: { pt: 'Diferenças', en: 'Differences', es: 'Diferencias' },
  figuras: { pt: 'Montar figuras', en: 'Build pictures', es: 'Armar figuras' },
  quebra: { pt: 'Quebra-cabeça', en: 'Puzzle', es: 'Rompecabezas' },
  nomear: { pt: 'Nomear', en: 'Naming', es: 'Nombrar' },
  organizar: { pt: 'Organizar o dia', en: 'Order the day', es: 'Ordenar el día' },
};

const EMOCOES: Record<EmocaoId, Record<Idioma, { rotulo: string; pista: string }>> = {
  feliz: {
    pt: { rotulo: 'Feliz', pista: 'a boca virada para cima' },
    en: { rotulo: 'Happy', pista: 'the mouth turned up' },
    es: { rotulo: 'Feliz', pista: 'la boca hacia arriba' },
  },
  triste: {
    pt: { rotulo: 'Triste', pista: 'a boca para baixo e a lágrima' },
    en: { rotulo: 'Sad', pista: 'the mouth turned down and the tear' },
    es: { rotulo: 'Triste', pista: 'la boca hacia abajo y la lágrima' },
  },
  bravo: {
    pt: { rotulo: 'Bravo', pista: 'as sobrancelhas apertadas' },
    en: { rotulo: 'Angry', pista: 'the squeezed eyebrows' },
    es: { rotulo: 'Enojado', pista: 'las cejas apretadas' },
  },
  assustado: {
    pt: { rotulo: 'Assustado', pista: 'os olhos grandes e a boca redonda' },
    en: { rotulo: 'Scared', pista: 'the big eyes and the round mouth' },
    es: { rotulo: 'Asustado', pista: 'los ojos grandes y la boca redonda' },
  },
  calmo: {
    pt: { rotulo: 'Calmo', pista: 'os olhos fechadinhos e a boca reta' },
    en: { rotulo: 'Calm', pista: 'the closed eyes and the straight mouth' },
    es: { rotulo: 'Tranquilo', pista: 'los ojos cerraditos y la boca recta' },
  },
};

/** Por que cada par combina (Associação). Chave: os dois ids em ordem alfabética, com "+". */
const PORQUE: Record<string, Record<Idioma, string>> = {
  'escova+pasta': { pt: 'A gente usa as duas para escovar os dentes.', en: 'We use both to brush our teeth.', es: 'Usamos los dos para cepillarnos los dientes.' },
  'meia+sapato': { pt: 'Primeiro a meia, depois o sapato.', en: 'First the sock, then the shoe.', es: 'Primero el calcetín, después el zapato.' },
  'colher+prato': { pt: 'A gente usa os dois para comer.', en: 'We use both to eat.', es: 'Usamos los dos para comer.' },
  'cama+travesseiro': { pt: 'O travesseiro fica na cama.', en: 'The pillow goes on the bed.', es: 'La almohada va en la cama.' },
  'lapis+livro': { pt: 'Os dois são da escola.', en: 'Both are for school.', es: 'Los dos son de la escuela.' },
  'sabonete+toalha': { pt: 'Primeiro lava com sabonete, depois seca com a toalha.', en: 'First wash with soap, then dry with the towel.', es: 'Primero lava con jabón, después seca con la toalla.' },
};

const ONDE: Record<Categoria, Record<Idioma, string>> = {
  banheiro: { pt: 'fica no banheiro', en: 'is in the bathroom', es: 'está en el baño' },
  cozinha: { pt: 'fica na cozinha', en: 'is in the kitchen', es: 'está en la cocina' },
  quarto: { pt: 'fica no quarto', en: 'is in the bedroom', es: 'está en el cuarto' },
  brincar: { pt: 'a gente usa para brincar ou na escola', en: 'is for playing or for school', es: 'es para jugar o para la escuela' },
  natureza: { pt: 'a gente vê lá fora', en: 'is something we see outside', es: 'lo vemos afuera' },
  animais: { pt: 'é um bichinho', en: 'is an animal', es: 'es un animalito' },
};

/** Momentos do dia (Organizar), pelo desenho de cada um. */
const MOMENTOS: Partial<Record<SpriteId, Record<Idioma, string>>> = {
  sol: { pt: 'Acordar', en: 'Wake up', es: 'Despertar' },
  xicara: { pt: 'Café da manhã', en: 'Breakfast', es: 'Desayuno' },
  mochila: { pt: 'Escola', en: 'School', es: 'Escuela' },
  prato: { pt: 'Almoço', en: 'Lunch', es: 'Almuerzo' },
  bola: { pt: 'Brincar', en: 'Play', es: 'Jugar' },
  chuveiro: { pt: 'Banho', en: 'Bath', es: 'Baño' },
  lua: { pt: 'Dormir', en: 'Sleep', es: 'Dormir' },
};

const maiuscula = (t: string) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);

/** Todas as frases dos jogos num idioma. */
export function textosJogo(idioma: Idioma) {
  const pt = idioma === 'pt';
  const en = idioma === 'en';
  const nome = (id: SpriteId) => (pt ? OBJETOS[id].nome : en ? NOMES_EN[id] : NOMES_ES[id][0]);
  /** "a escova" / "the toothbrush" / "el cepillo" */
  const oNome = (id: SpriteId) => (pt ? `${OBJETOS[id].artigo} ${OBJETOS[id].nome}` : en ? `the ${NOMES_EN[id]}` : `${NOMES_ES[id][1] === 'f' ? 'la' : 'el'} ${NOMES_ES[id][0]}`);
  const tr = (p: string, e: string, s: string) => (pt ? p : en ? e : s);

  return {
    idioma,
    nomeJogo: (id: JogoId) => NOMES_JOGO[id][idioma],
    nome,
    oNome,
    // ---------------------------------------------------------------- comuns
    quase: tr('Quase!', 'Almost!', '¡Casi!'),
    issoMesmo: tr('Isso mesmo!', 'That’s right!', '¡Muy bien!'),
    pedirDica: tr('Pedir dica', 'Get a hint', 'Pedir pista'),
    ouvirDeNovo: tr('Ouvir de novo', 'Listen again', 'Escuchar otra vez'),
    rodada: (a: number, b: number) => tr(`Rodada ${a} de ${b}`, `Round ${a} of ${b}`, `Ronda ${a} de ${b}`),
    dica: (t: string) => tr(`Dica: ${t}`, `Hint: ${t}`, `Pista: ${t}`),
    proxima: tr('Próxima', 'Next', 'Siguiente'),
    proximaFigura: tr('Próxima figura', 'Next picture', 'Siguiente figura'),
    proximoDia: tr('Próximo dia', 'Next day', 'Siguiente día'),
    terminarJogo: tr('Terminar jogo', 'Finish game', 'Terminar juego'),
    lugar: (n: number) => tr(`Lugar ${n}`, `Spot ${n}`, `Lugar ${n}`),
    lugarPreenchido: tr('Lugar preenchido', 'Spot filled', 'Lugar lleno'),
    peca: (n: number) => tr(`Peça ${n}`, `Piece ${n}`, `Pieza ${n}`),
    pecaEncaixada: tr('Peça encaixada', 'Piece in place', 'Pieza encajada'),
    // ---------------------------------------------------------------- emoções
    emocao: (e: EmocaoId) => EMOCOES[e][idioma],
    comoSeSente: tr('Como ele está se sentindo?', 'How is he feeling?', '¿Cómo se siente?'),
    rostoCrianca: tr('Rosto de uma criança', 'A child’s face', 'Cara de un niño'),
    dicaOlhe: (pista: string) => tr(`Dica: olhe ${pista}.`, `Hint: look at ${pista}.`, `Pista: mira ${pista}.`),
    quaseEmocao: tr('Olhe a boca e os olhos dele. Tente de novo.', 'Look at his mouth and eyes. Try again.', 'Mira su boca y sus ojos. Intenta otra vez.'),
    acertoEmocao: (e: EmocaoId) => {
      const { rotulo, pista } = EMOCOES[e][idioma];
      return tr(`Ele está ${rotulo.toLowerCase()}: olhe ${pista}.`, `He is ${rotulo.toLowerCase()}: look at ${pista}.`, `Está ${rotulo.toLowerCase()}: mira ${pista}.`);
    },
    // ---------------------------------------------------------------- memória
    olheCadaCarta: tr('Olhe bem cada carta!', 'Look at each card!', '¡Mira bien cada carta!'),
    olheCadaCartaFala: tr('Olhe bem onde está cada carta.', 'Look closely at where each card is.', 'Mira bien dónde está cada carta.'),
    achePares: tr('Ache os pares!', 'Find the pairs!', '¡Encuentra las parejas!'),
    acheParesFala: tr('Agora ache os pares.', 'Now find the pairs.', 'Ahora encuentra las parejas.'),
    cartaVirada: tr('Carta virada', 'Face-down card', 'Carta boca abajo'),
    naoEPar: tr('Não é par. Tente lembrar onde estava a outra.', 'Not a pair. Try to remember where the other one was.', 'No es pareja. Intenta recordar dónde estaba la otra.'),
    achouTodos: tr('Achou todos!', 'You found them all!', '¡Encontraste todas!'),
    // ---------------------------------------------------------------- associação
    combinaCom: (id: SpriteId) => tr(`O que combina com ${oNome(id)}?`, `What goes with ${oNome(id)}?`, `¿Qué va con ${oNome(id)}?`),
    dicaPense: (id: SpriteId) => tr(`Dica: pense quando a gente usa ${oNome(id)}.`, `Hint: think about when we use ${oNome(id)}.`, `Pista: piensa cuándo usamos ${oNome(id)}.`),
    naoCombina: (id: SpriteId) => tr(`Esse não combina com ${oNome(id)}. Tente outro.`, `That one doesn’t go with ${oNome(id)}. Try another.`, `Ese no va con ${oNome(id)}. Prueba otro.`),
    porque: (a: SpriteId, b: SpriteId) => PORQUE[[a, b].sort().join('+')]?.[idioma] ?? '',
    // ---------------------------------------------------------------- diferenças
    acheDiferencas: (n: number) =>
      n === 1 ? tr('Ache a diferença!', 'Find the difference!', '¡Encuentra la diferencia!') : tr(`Ache as ${n} diferenças!`, `Find the ${n} differences!`, `¡Encuentra las ${n} diferencias!`),
    diferencasFala: tr(
      'Compare as duas figuras. Toque, na de baixo, no que está diferente.',
      'Compare the two pictures. On the bottom one, tap what is different.',
      'Compara las dos figuras. En la de abajo, toca lo que es diferente.',
    ),
    modelo: tr('Modelo', 'Model', 'Modelo'),
    toqueNoQueMudou: (a: number, n: number) => tr(`Toque aqui no que mudou · achou ${a} de ${n}`, `Tap what changed here · found ${a} of ${n}`, `Toca aquí lo que cambió · encontraste ${a} de ${n}`),
    diferencaEncontrada: tr('Diferença encontrada', 'Difference found', 'Diferencia encontrada'),
    quaseDiferenca: tr('Esse está igual ao de cima. Compare de novo.', 'That one is the same as above. Compare again.', 'Ese es igual al de arriba. Compara otra vez.'),
    achouDiferencas: (n: number) => (n === 1 ? tr('Achou a diferença!', 'You found it!', '¡La encontraste!') : tr(`Achou as ${n}!`, `You found all ${n}!`, `¡Encontraste las ${n}!`)),
    // ---------------------------------------------------------------- montar figuras e quebra-cabeça
    monte: (id: SpriteId) => tr(`Monte ${oNome(id)}!`, `Build ${oNome(id)}!`, `¡Arma ${oNome(id)}!`),
    monteFalaToque: (id: SpriteId) => tr(`Monte ${oNome(id)}. Toque na peça e depois no lugar dela.`, `Build ${oNome(id)}. Tap a piece, then its place.`, `Arma ${oNome(id)}. Toca una pieza y después su lugar.`),
    monteFalaArraste: (id: SpriteId) => tr(`Monte ${oNome(id)}. Arraste cada peça até o lugar dela.`, `Build ${oNome(id)}. Drag each piece to its place.`, `Arma ${oNome(id)}. Arrastra cada pieza a su lugar.`),
    voceMontou: (id: SpriteId) => tr(`Você montou ${oNome(id)}!`, `You built ${oNome(id)}!`, `¡Armaste ${oNome(id)}!`),
    toqueNumaPeca: tr('Toque numa peça', 'Tap a piece', 'Toca una pieza'),
    agoraNoLugar: tr('Agora toque no lugar dela no quadro', 'Now tap its place on the board', 'Ahora toca su lugar en el tablero'),
    arrasteUmaPeca: tr('Arraste uma peça (ou toque nela)', 'Drag a piece (or tap it)', 'Arrastra una pieza (o tócala)'),
    quaseFiguras: tr('Olhe o desenho clarinho no quadro e procure onde a peça encaixa.', 'Look at the light drawing on the board and find where the piece fits.', 'Mira el dibujo clarito en el tablero y busca dónde encaja la pieza.'),
    quaseQuebra: tr('Quase! Essa peça é de outro lugar.', 'Almost! That piece goes somewhere else.', '¡Casi! Esa pieza va en otro lugar.'),
    // ---------------------------------------------------------------- nomear
    toqueNo: (id: SpriteId) => tr(`Toque ${comArtigo(id)}`, `Tap ${oNome(id)}`, `Toca ${oNome(id)}`),
    dicaOnde: (id: SpriteId) => tr(`Dica: ${oNome(id)} ${ONDE[OBJETOS[id].categoria].pt}.`, `Hint: ${oNome(id)} ${ONDE[OBJETOS[id].categoria].en}.`, `Pista: ${oNome(id)} ${ONDE[OBJETOS[id].categoria].es}.`),
    quaseNomear: (escolha: SpriteId, certa: SpriteId) =>
      tr(`Esse é ${oNome(escolha)}. Procure ${oNome(certa)}.`, `That is ${oNome(escolha)}. Look for ${oNome(certa)}.`, `Es ${oNome(escolha)}. Busca ${oNome(certa)}.`),
    issoObjeto: (id: SpriteId) => tr(`Isso! ${maiuscula(oNome(id))}.`, `Yes! ${maiuscula(oNome(id))}.`, `¡Eso! ${maiuscula(oNome(id))}.`),
    esseE: (id: SpriteId) => tr(`Esse é ${oNome(id)}.`, `That is ${oNome(id)}.`, `Es ${oNome(id)}.`),
    objetoComPonto: (id: SpriteId) => `${maiuscula(oNome(id))}.`,
    // ---------------------------------------------------------------- organizar o dia
    coloqueNaOrdem: tr('Coloque o dia na ordem', 'Put the day in order', 'Ordena el día'),
    coloqueNaOrdemFala: tr('O que acontece primeiro no dia? Toque na ordem.', 'What happens first in the day? Tap them in order.', '¿Qué pasa primero en el día? Tócalos en orden.'),
    rotuloLugar: (i: number, n: number) => (i === 0 ? tr('Primeiro', 'First', 'Primero') : i === n - 1 ? tr('Por último', 'Last', 'Al final') : tr('Depois', 'Then', 'Después')),
    vazio: tr('vazio', 'empty', 'vacío'),
    momento: (id: SpriteId, rotuloPt: string) => MOMENTOS[id]?.[idioma] ?? rotuloPt,
    quaseOrganizar: tr('Ainda não. O que vem antes no dia?', 'Not yet. What comes earlier in the day?', 'Todavía no. ¿Qué viene antes en el día?'),
    diaEmOrdem: tr('O dia está em ordem!', 'The day is in order!', '¡El día está en orden!'),
    // ---------------------------------------------------------------- cabeçalho da lição
    jogoDe: (a: number, b: number) => tr(`Jogo ${a} de ${b}`, `Game ${a} of ${b}`, `Juego ${a} de ${b}`),
    depois: (nomeJogo: string) => tr(`depois: ${nomeJogo}`, `next: ${nomeJogo}`, `después: ${nomeJogo}`),
    ultimoJogo: tr('último jogo', 'last game', 'último juego'),
  };
}

export type TextosJogo = ReturnType<typeof textosJogo>;
