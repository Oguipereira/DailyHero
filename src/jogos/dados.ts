/**
 * O que cada sprite representa e como os jogos usam os objetos.
 * Arquivo puro (sem React), para os testes.
 */
import { COM_VARIANTE_COR, type SpriteId } from './sprites';

export type Categoria = 'banheiro' | 'cozinha' | 'quarto' | 'brincar' | 'natureza' | 'animais';

export type Objeto = { nome: string; artigo: 'a' | 'o'; categoria: Categoria };

export const OBJETOS: Record<SpriteId, Objeto> = {
  escova: { nome: 'escova', artigo: 'a', categoria: 'banheiro' },
  pasta: { nome: 'pasta de dente', artigo: 'a', categoria: 'banheiro' },
  sabonete: { nome: 'sabonete', artigo: 'o', categoria: 'banheiro' },
  toalha: { nome: 'toalha', artigo: 'a', categoria: 'banheiro' },
  chuveiro: { nome: 'chuveiro', artigo: 'o', categoria: 'banheiro' },
  prato: { nome: 'prato', artigo: 'o', categoria: 'cozinha' },
  colher: { nome: 'colher', artigo: 'a', categoria: 'cozinha' },
  copo: { nome: 'copo', artigo: 'o', categoria: 'cozinha' },
  maca: { nome: 'maçã', artigo: 'a', categoria: 'cozinha' },
  banana: { nome: 'banana', artigo: 'a', categoria: 'cozinha' },
  xicara: { nome: 'xícara', artigo: 'a', categoria: 'cozinha' },
  cama: { nome: 'cama', artigo: 'a', categoria: 'quarto' },
  travesseiro: { nome: 'travesseiro', artigo: 'o', categoria: 'quarto' },
  meia: { nome: 'meia', artigo: 'a', categoria: 'quarto' },
  sapato: { nome: 'sapato', artigo: 'o', categoria: 'quarto' },
  camiseta: { nome: 'camiseta', artigo: 'a', categoria: 'quarto' },
  bola: { nome: 'bola', artigo: 'a', categoria: 'brincar' },
  carrinho: { nome: 'carrinho', artigo: 'o', categoria: 'brincar' },
  livro: { nome: 'livro', artigo: 'o', categoria: 'brincar' },
  lapis: { nome: 'lápis', artigo: 'o', categoria: 'brincar' },
  mochila: { nome: 'mochila', artigo: 'a', categoria: 'brincar' },
  sol: { nome: 'sol', artigo: 'o', categoria: 'natureza' },
  lua: { nome: 'lua', artigo: 'a', categoria: 'natureza' },
  flor: { nome: 'flor', artigo: 'a', categoria: 'natureza' },
  arvore: { nome: 'árvore', artigo: 'a', categoria: 'natureza' },
  casa: { nome: 'casa', artigo: 'a', categoria: 'natureza' },
  gato: { nome: 'gato', artigo: 'o', categoria: 'animais' },
  cachorro: { nome: 'cachorro', artigo: 'o', categoria: 'animais' },
  peixe: { nome: 'peixe', artigo: 'o', categoria: 'animais' },
};

/** "na escova", "no prato". */
export const comArtigo = (id: SpriteId, prep: 'em' | 'de' = 'em') => {
  const o = OBJETOS[id];
  const ar = prep === 'em' ? (o.artigo === 'a' ? 'na' : 'no') : o.artigo === 'a' ? 'da' : 'do';
  return `${ar} ${o.nome}`;
};

/** Fundo claro da carta de cada cômodo (passa no contraste com o contorno escuro). */
export const FUNDO_CATEGORIA: Record<Categoria, string> = {
  banheiro: '#E1F4FC',
  cozinha: '#FFF2D4',
  quarto: '#F1EAFE',
  brincar: '#EEF8DC',
  natureza: '#DFF7EF',
  animais: '#FCE6F1',
};

/** Memória: objetos da casa (ligam o jogo às tarefas da manhã). */
export const OBJETOS_MEMORIA: SpriteId[] = ['escova', 'prato', 'cama', 'copo', 'bola', 'sapato', 'maca', 'toalha'];

/** Associação: o que combina com o quê (uso no dia a dia). */
export const PARES: [SpriteId, SpriteId][] = [
  ['escova', 'pasta'],
  ['meia', 'sapato'],
  ['prato', 'colher'],
  ['travesseiro', 'cama'],
  ['lapis', 'livro'],
  ['sabonete', 'toalha'],
];

/** Nomear: objetos com nome bem conhecido pelas crianças pequenas. */
export const OBJETOS_NOMEAR: SpriteId[] = [
  'escova', 'sabonete', 'toalha', 'chuveiro',
  'prato', 'colher', 'copo', 'maca', 'banana',
  'cama', 'meia', 'sapato', 'camiseta',
  'bola', 'carrinho', 'livro', 'mochila',
  'sol', 'lua', 'flor', 'arvore', 'casa',
  'gato', 'cachorro', 'peixe',
];

/** Organizar o dia: momentos na ordem em que acontecem. */
export type Momento = { id: SpriteId; rotulo: string };
export const MOMENTOS: Momento[] = [
  { id: 'sol', rotulo: 'Acordar' },
  { id: 'xicara', rotulo: 'Café da manhã' },
  { id: 'mochila', rotulo: 'Escola' },
  { id: 'prato', rotulo: 'Almoço' },
  { id: 'bola', rotulo: 'Brincar' },
  { id: 'chuveiro', rotulo: 'Banho' },
  { id: 'lua', rotulo: 'Dormir' },
];

/** Figuras para montar (Montar figuras e Quebra-cabeça) e o fundo de cada uma. */
export const FIGURAS_MONTAR: { id: SpriteId; fundo: string }[] = [
  { id: 'casa', fundo: '#BDE7F7' },
  { id: 'arvore', fundo: '#DFF7EF' },
  { id: 'sol', fundo: '#BDE7F7' },
];
export const FIGURAS_QUEBRA: { id: SpriteId; fundo: string }[] = [
  { id: 'gato', fundo: '#FFF2D4' },
  { id: 'peixe', fundo: '#BDE7F7' },
  { id: 'flor', fundo: '#EEF8DC' },
  { id: 'carrinho', fundo: '#F1EAFE' },
];

/** Diferenças: objetos que podem aparecer nas cenas (todos têm a versão de outra cor, para a diferença "sutil"). */
export const OBJETOS_CENA: SpriteId[] = [...COM_VARIANTE_COR];
