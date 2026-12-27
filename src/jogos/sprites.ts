/**
 * Os objetos desenhados dos jogos (pixel art, PNG 384x384 com fundo transparente, em assets/sprites).
 * Os mesmos desenhos aparecem em todos os jogos: ver o mesmo objeto em contextos diferentes ajuda a generalizar.
 *
 * Arquivo puro (sem React), para os testes. As imagens em si são carregadas em imagens.ts.
 * Como incluir um desenho novo: docs/GAMIFICACAO.md → "Sprites, imagens e áudio".
 */

export const SPRITE_IDS = [
  'escova', 'pasta', 'sabonete', 'toalha', 'chuveiro',
  'prato', 'colher', 'copo', 'maca', 'banana', 'xicara',
  'cama', 'travesseiro', 'meia', 'sapato', 'camiseta',
  'bola', 'carrinho', 'livro', 'lapis', 'mochila',
  'sol', 'lua', 'flor', 'arvore', 'casa',
  'gato', 'cachorro', 'peixe',
] as const;

export type SpriteId = (typeof SPRITE_IDS)[number];

/** Objetos que também têm a versão "de outra cor" (<nome>-cor.png), usada nas diferenças sutis. */
export const COM_VARIANTE_COR = ['bola', 'flor', 'gato', 'carrinho', 'maca', 'sol', 'livro', 'peixe', 'sapato', 'copo', 'arvore', 'mochila'] as const satisfies readonly SpriteId[];

export type SpriteComCor = (typeof COM_VARIANTE_COR)[number];

export const temVarianteCor = (id: SpriteId): id is SpriteComCor => (COM_VARIANTE_COR as readonly string[]).includes(id);

/** Lado das imagens em pixels (o script scripts/preparar_sprites.py gera neste tamanho). */
export const TAM_IMAGEM = 384;
