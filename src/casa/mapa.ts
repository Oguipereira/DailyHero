/**
 * Mapa da casa aberta (24 x 28 quadradinhos, vistos de cima). Arquivo puro (sem React), para os testes.
 * A imagem é assets/casa/casa.png, gerada por scripts/desenhar_casa.py junto com esta grade:
 *   '#' parede · 'o' móvel ou objeto · '.' dá para andar.
 */
import type { HabitoId } from '@/data/catalogo';
import type { SpriteId } from '@/jogos/sprites';

export const MAPA_L = 24;
export const MAPA_A = 28;

export const GRADE = [
  '########################',
  '########################',
  '#ooo....oooo#ooo....oo.#',
  '#ooo....oooo#ooo....oo.#',
  '#ooo........#..........#',
  '#ooo........#..........#',
  '#ooo........#..........#',
  '#......................#',
  '#...................ooo#',
  '#...........#.......ooo#',
  '#.........oo#.......ooo#',
  '#.........oo#.......ooo#',
  '#.........oo#.......ooo#',
  '#####..##########..#####',
  '#####..##########..#####',
  '#........ooo#ooooooo.oo#',
  '#...........#ooooooo.oo#',
  '#...o.......#..........#',
  '#.....o.....#..........#',
  '#...........#..........#',
  '#..............oooooo..#',
  '#..............oooooo..#',
  '#...........#..oooooo..#',
  '#...........#..........#',
  '#.ooooo.....#..........#',
  '#.ooooo...oo#........oo#',
  '#......o..oo#........oo#',
  '########################',
] as const;

export type Ponto = { x: number; y: number };
export type Comodo = 'Quarto' | 'Banheiro' | 'Sala' | 'Cozinha';

export const andavel = (p: Ponto) => GRADE[p.y]?.[p.x] === '.';

export function comodoDe(p: Ponto): Comodo {
  if (p.y <= 13) return p.x <= 12 ? 'Quarto' : 'Banheiro';
  return p.x <= 12 ? 'Sala' : 'Cozinha';
}

/**
 * Onde fica cada tarefa: `centro` é o meio do objeto (em quadradinhos, pode ser fração),
 * `chegada` é o quadradinho onde o herói para para fazer a tarefa, e `sprite` é o desenho que marca o ponto
 * (sem sprite: o próprio móvel do desenho da casa marca, como o vaso e o sofá). `perto` é para o leitor de tela.
 */
export type PontoTarefa = { centro: Ponto; chegada: Ponto; sprite?: SpriteId; perto: string };

export const PONTOS_TAREFA: Record<HabitoId, PontoTarefa> = {
  arrumar: { centro: { x: 9.5, y: 2.6 }, chegada: { x: 9, y: 4 }, sprite: 'camiseta', perto: 'do armário' },
  quarto: { centro: { x: 2, y: 3.2 }, chegada: { x: 4, y: 4 }, sprite: 'travesseiro', perto: 'da cama' },
  dentes: { centro: { x: 14, y: 2.6 }, chegada: { x: 14, y: 4 }, sprite: 'escova', perto: 'da pia do banheiro' },
  higiene: { centro: { x: 20.5, y: 2.7 }, chegada: { x: 20, y: 4 }, perto: 'do vaso' },
  banho: { centro: { x: 21, y: 9.4 }, chegada: { x: 19, y: 10 }, sprite: 'chuveiro', perto: 'do chuveiro' },
  maos: { centro: { x: 14.3, y: 15.6 }, chegada: { x: 14, y: 17 }, sprite: 'sabonete', perto: 'da pia da cozinha' },
  comer: { centro: { x: 17.5, y: 21 }, chegada: { x: 17, y: 23 }, sprite: 'prato', perto: 'da mesa' },
  brincar: { centro: { x: 4, y: 17 }, chegada: { x: 4, y: 18 }, sprite: 'bola', perto: 'do tapete' },
  comunicar: { centro: { x: 4.5, y: 24.6 }, chegada: { x: 4, y: 23 }, perto: 'do sofá' },
};

/** Objetos para explorar: tocar faz o herói ir até lá e mostra (e fala) o nome. Não conta como erro. */
export type ObjetoCasa = { sprite: SpriteId; centro: Ponto; chegada: Ponto };
export const OBJETOS_CASA: ObjetoCasa[] = [
  { sprite: 'toalha', centro: { x: 18.5, y: 1.5 }, chegada: { x: 18, y: 2 } },
  { sprite: 'livro', centro: { x: 10, y: 15.3 }, chegada: { x: 10, y: 16 } },
  { sprite: 'carrinho', centro: { x: 6, y: 18 }, chegada: { x: 6, y: 19 } },
  { sprite: 'mochila', centro: { x: 7, y: 26 }, chegada: { x: 7, y: 25 } },
  { sprite: 'gato', centro: { x: 2.3, y: 24.5 }, chegada: { x: 2, y: 23 } },
  { sprite: 'copo', centro: { x: 16.6, y: 15.5 }, chegada: { x: 16, y: 17 } },
  { sprite: 'maca', centro: { x: 18.7, y: 21.3 }, chegada: { x: 19, y: 23 } },
  { sprite: 'cachorro', centro: { x: 21.5, y: 25.7 }, chegada: { x: 20, y: 25 } },
];

/** Onde o herói começa a lição: no quarto, perto da cama. */
export const INICIO: Ponto = { x: 6, y: 6 };

/**
 * Caminho mais curto andando em 4 direções (busca em largura). Devolve os quadradinhos depois do início,
 * até o destino, ou null se não dá para chegar.
 */
export function caminho(de: Ponto, para: Ponto): Ponto[] | null {
  if (!andavel(para)) return null;
  if (de.x === para.x && de.y === para.y) return [];
  const chave = (p: Ponto) => p.y * MAPA_L + p.x;
  const veio = new Map<number, number>([[chave(de), -1]]);
  const fila: Ponto[] = [de];
  while (fila.length) {
    const p = fila.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = { x: p.x + dx, y: p.y + dy };
      if (!andavel(q) || veio.has(chave(q))) continue;
      veio.set(chave(q), chave(p));
      if (q.x === para.x && q.y === para.y) {
        const out: Ponto[] = [];
        let k = chave(q);
        while (k !== chave(de)) {
          out.unshift({ x: k % MAPA_L, y: Math.floor(k / MAPA_L) });
          k = veio.get(k)!;
        }
        return out;
      }
      fila.push(q);
    }
  }
  return null;
}

/** O quadradinho andável mais perto de um ponto tocado (para quando tocam num móvel ou parede). */
export function andavelMaisPerto(p: Ponto, raio = 2): Ponto | null {
  const base = { x: Math.round(p.x), y: Math.round(p.y) };
  if (andavel(base)) return base;
  let melhor: Ponto | null = null;
  let dist = Infinity;
  for (let dy = -raio; dy <= raio; dy++)
    for (let dx = -raio; dx <= raio; dx++) {
      const q = { x: base.x + dx, y: base.y + dy };
      const d2 = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
      if (andavel(q) && d2 < dist) {
        dist = d2;
        melhor = q;
      }
    }
  return melhor;
}

/** Junta passos na mesma direção em trechos retos (menos animações, andar mais liso). */
export function trechos(de: Ponto, passos: Ponto[]): { ate: Ponto; dir: 'cima' | 'baixo' | 'esq' | 'dir'; tamanho: number }[] {
  const out: { ate: Ponto; dir: 'cima' | 'baixo' | 'esq' | 'dir'; tamanho: number }[] = [];
  let atual = de;
  for (const p of passos) {
    const dir = p.x > atual.x ? 'dir' : p.x < atual.x ? 'esq' : p.y > atual.y ? 'baixo' : 'cima';
    const ultimo = out[out.length - 1];
    if (ultimo && ultimo.dir === dir) {
      ultimo.ate = p;
      ultimo.tamanho += 1;
    } else out.push({ ate: p, dir, tamanho: 1 });
    atual = p;
  }
  return out;
}
