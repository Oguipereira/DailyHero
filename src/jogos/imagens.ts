/**
 * As imagens dos objetos (geradas por scripts/preparar_sprites.py).
 * O React Native só aceita require com caminho escrito por extenso, por isso a lista é feita à mão.
 */
import type { SpriteComCor, SpriteId } from './sprites';

export const IMAGENS: Record<SpriteId, number> = {
  escova: require('../../assets/sprites/escova.png'),
  pasta: require('../../assets/sprites/pasta.png'),
  sabonete: require('../../assets/sprites/sabonete.png'),
  toalha: require('../../assets/sprites/toalha.png'),
  chuveiro: require('../../assets/sprites/chuveiro.png'),
  prato: require('../../assets/sprites/prato.png'),
  colher: require('../../assets/sprites/colher.png'),
  copo: require('../../assets/sprites/copo.png'),
  maca: require('../../assets/sprites/maca.png'),
  banana: require('../../assets/sprites/banana.png'),
  xicara: require('../../assets/sprites/xicara.png'),
  cama: require('../../assets/sprites/cama.png'),
  travesseiro: require('../../assets/sprites/travesseiro.png'),
  meia: require('../../assets/sprites/meia.png'),
  sapato: require('../../assets/sprites/sapato.png'),
  camiseta: require('../../assets/sprites/camiseta.png'),
  bola: require('../../assets/sprites/bola.png'),
  carrinho: require('../../assets/sprites/carrinho.png'),
  livro: require('../../assets/sprites/livro.png'),
  lapis: require('../../assets/sprites/lapis.png'),
  mochila: require('../../assets/sprites/mochila.png'),
  sol: require('../../assets/sprites/sol.png'),
  lua: require('../../assets/sprites/lua.png'),
  flor: require('../../assets/sprites/flor.png'),
  arvore: require('../../assets/sprites/arvore.png'),
  casa: require('../../assets/sprites/casa.png'),
  gato: require('../../assets/sprites/gato.png'),
  cachorro: require('../../assets/sprites/cachorro.png'),
  peixe: require('../../assets/sprites/peixe.png'),
};

export const IMAGENS_COR: Record<SpriteComCor, number> = {
  bola: require('../../assets/sprites/bola-cor.png'),
  flor: require('../../assets/sprites/flor-cor.png'),
  gato: require('../../assets/sprites/gato-cor.png'),
  carrinho: require('../../assets/sprites/carrinho-cor.png'),
  maca: require('../../assets/sprites/maca-cor.png'),
  sol: require('../../assets/sprites/sol-cor.png'),
  livro: require('../../assets/sprites/livro-cor.png'),
  peixe: require('../../assets/sprites/peixe-cor.png'),
  sapato: require('../../assets/sprites/sapato-cor.png'),
  copo: require('../../assets/sprites/copo-cor.png'),
  arvore: require('../../assets/sprites/arvore-cor.png'),
  mochila: require('../../assets/sprites/mochila-cor.png'),
};
