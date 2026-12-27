/**
 * Regras da casa isométrica (arquivo puro, sem React, para os testes):
 * onde dá para andar, caminho mais curto, conversão tela <-> quadradinho e quem fica na frente de quem.
 * Coordenadas: x = coluna, z = linha (de 0 a N-1). O centro do quadradinho (x, z) é (x + 0,5; z + 0,5).
 */
import { BLOQUEIOS, CAMADAS, CASA, N, OBJETOS_ISO, OCUPADO, PASSO_MASCARA, PROJ, type ObjetoIso } from './casaIso';

export type Ponto = { x: number; z: number };
export type Direcao = 'dir' | 'baixo' | 'esq' | 'cima'; // +x, +z, -x, -z
export type Comodo = 'Quarto' | 'Banheiro' | 'Sala' | 'Cozinha' | 'Quintal';

export const dentro = (p: Ponto) => p.x >= 0 && p.z >= 0 && p.x < N && p.z < N;
export const andavel = (p: Ponto) => dentro(p) && OCUPADO[p.z][p.x] === '0';

const bloqueado = new Set<string>();
for (const [x1, z1, x2, z2] of BLOQUEIOS) {
  bloqueado.add(`${x1},${z1}|${x2},${z2}`);
  bloqueado.add(`${x2},${z2}|${x1},${z1}`);
}
/** Dá para passar de um quadradinho para o vizinho (sem parede no meio)? */
export const passa = (a: Ponto, b: Ponto) => !bloqueado.has(`${a.x},${a.z}|${b.x},${b.z}`);

export function comodoDe(p: Ponto): Comodo {
  if (p.x >= CASA || p.z >= CASA) return 'Quintal';
  if (p.z < 5) return p.x < 5 ? 'Quarto' : 'Banheiro';
  return p.x < 5 ? 'Sala' : 'Cozinha';
}

/** Caminho mais curto em 4 direções (busca em largura). Devolve os quadradinhos depois do início, ou null. */
export function caminho(de: Ponto, para: Ponto): Ponto[] | null {
  if (!andavel(para)) return null;
  if (de.x === para.x && de.z === para.z) return [];
  const k = (p: Ponto) => p.z * N + p.x;
  const veio = new Map<number, number>([[k(de), -1]]);
  const fila: Ponto[] = [de];
  for (let i = 0; i < fila.length; i++) {
    const p = fila[i];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = { x: p.x + dx, z: p.z + dz };
      if (!andavel(q) || veio.has(k(q)) || !passa(p, q)) continue;
      veio.set(k(q), k(p));
      if (q.x === para.x && q.z === para.z) {
        const out: Ponto[] = [];
        let c = k(q);
        while (c !== k(de)) {
          out.unshift({ x: c % N, z: Math.floor(c / N) });
          c = veio.get(c)!;
        }
        return out;
      }
      fila.push(q);
    }
  }
  return null;
}

export type Trecho = { ate: Ponto; dir: Direcao; passos: Ponto[] };

/** Junta passos na mesma direção em trechos retos (andar mais liso, menos animações). */
export function trechos(de: Ponto, passos: Ponto[]): Trecho[] {
  const out: Trecho[] = [];
  let atual = de;
  for (const p of passos) {
    const dir: Direcao = p.x > atual.x ? 'dir' : p.x < atual.x ? 'esq' : p.z > atual.z ? 'baixo' : 'cima';
    const ultimo = out[out.length - 1];
    if (ultimo && ultimo.dir === dir) {
      ultimo.ate = p;
      ultimo.passos.push(p);
    } else out.push({ ate: p, dir, passos: [p] });
    atual = p;
  }
  return out;
}

export function direcaoPara(de: Ponto, para: { x: number; z: number }): Direcao {
  const dx = para.x - de.x;
  const dz = para.z - de.z;
  if (Math.abs(dx) >= Math.abs(dz)) return dx >= 0 ? 'dir' : 'esq';
  return dz >= 0 ? 'baixo' : 'cima';
}

// ---------------------------------------------------------------- tela <-> chão (em pixels da imagem da casa)
/** Ponto do mundo (x, altura, z em quadradinhos) para pixel da imagem. */
export function paraTela(x: number, z: number, altura = 0): [number, number] {
  return [
    PROJ.origem[0] + x * PROJ.X[0] + altura * PROJ.Y[0] + z * PROJ.Z[0],
    PROJ.origem[1] + x * PROJ.X[1] + altura * PROJ.Y[1] + z * PROJ.Z[1],
  ];
}
const det = PROJ.X[0] * PROJ.Z[1] - PROJ.Z[0] * PROJ.X[1];
/** Pixel da imagem para ponto no chão (x, z contínuos). */
export function doChao(px: number, py: number): { x: number; z: number } {
  const dx = px - PROJ.origem[0];
  const dy = py - PROJ.origem[1];
  return { x: (dx * PROJ.Z[1] - dy * PROJ.Z[0]) / det, z: (PROJ.X[0] * dy - PROJ.X[1] * dx) / det };
}

/** Quadradinho andável mais perto de um ponto do chão (para quando tocam numa parede ou fora da casa). */
export function andavelMaisPerto(p: { x: number; z: number }, raio = 1.6): Ponto | null {
  let melhor: Ponto | null = null;
  let dist = Infinity;
  for (let z = Math.floor(p.z - raio); z <= Math.ceil(p.z + raio); z++)
    for (let x = Math.floor(p.x - raio); x <= Math.ceil(p.x + raio); x++) {
      const q = { x, z };
      const d = (x + 0.5 - p.x) ** 2 + (z + 0.5 - p.z) ** 2;
      if (andavel(q) && d < dist && d <= raio * raio) {
        dist = d;
        melhor = q;
      }
    }
  return melhor;
}

// ---------------------------------------------------------------- toque nos objetos
const camadaDe = new Map<string, number>(CAMADAS.map((c) => [c.id as string, c.ordem as number]));
/** Objetos do da frente para o de trás (o toque escolhe o primeiro que acertar). */
const PELA_FRENTE = [...OBJETOS_ISO].sort((a, b) => {
  const pa = camadaDe.get(a.id) ?? -1;
  const pb = camadaDe.get(b.id) ?? -1;
  if (pa !== pb) return pb - pa;
  return b.pe[0] + b.pe[1] + b.pe[2] + b.pe[3] - (a.pe[0] + a.pe[1] + a.pe[2] + a.pe[3]);
});

/** Qual objeto está no pixel tocado (pela máscara do desenho; se não, pelo quadradinho que ele ocupa). */
export function objetoNoPonto(px: number, py: number): ObjetoIso | null {
  for (const o of PELA_FRENTE) {
    const [x, y, l, a] = o.toque;
    if (px < x || py < y || px >= x + l || py >= y + a) continue;
    const linha = o.mascara[Math.floor((py - y) / PASSO_MASCARA)];
    if (linha && linha[Math.floor((px - x) / PASSO_MASCARA)] === '1') return o;
  }
  const c = doChao(px, py);
  const t = { x: Math.floor(c.x), z: Math.floor(c.z) };
  if (!dentro(t) || OCUPADO[t.z][t.x] !== '1') return null;
  return PELA_FRENTE.find((o) => t.x >= o.pe[0] && t.x <= o.pe[2] && t.z >= o.pe[1] && t.z <= o.pe[3]) ?? null;
}

// ---------------------------------------------------------------- quem fica na frente
/** A camada fica na frente do herói parado no quadradinho p? (regra do eixo que separa as duas caixas) */
export function naFrenteDoHeroi(caixa: readonly number[], p: Ponto): boolean {
  const h = [p.x + 0.2, p.z + 0.2, p.x + 0.8, p.z + 0.8];
  const atras = caixa[2] <= h[0] || caixa[3] <= h[1];
  const frente = h[2] <= caixa[0] || h[3] <= caixa[1];
  return frente && !atras;
}
