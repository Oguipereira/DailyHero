/**
 * Aparência do herói (a criança escolhe na tela "Meu herói"). Arquivo puro, sem React, para os testes.
 */
import { duo } from '@/theme/tokens';

export const PELES = {
  p1: duo.pele1,
  p2: duo.pele2,
  p3: duo.pele3,
  p4: duo.pele4,
  p5: duo.pele5,
  p6: duo.pele6,
} as const;
export type Pele = keyof typeof PELES;

export const CABELOS = ['curto', 'cacheado', 'longo', 'rabo', 'espetado'] as const;
export type Cabelo = (typeof CABELOS)[number];
export const NOMES_CABELO: Record<Cabelo, string> = { curto: 'Curto', cacheado: 'Cacheado', longo: 'Longo', rabo: 'Rabo de cavalo', espetado: 'Espetado' };

export const CORES_CABELO = {
  preto: duo.cabeloPreto,
  castanho: duo.cabeloCastanho,
  ruivo: duo.cabeloRuivo,
  loiro: duo.cabeloLoiro,
  azul: duo.cabeloAzul,
} as const;
export type CorCabelo = keyof typeof CORES_CABELO;

export const ROUPAS = {
  azul: [duo.azul, duo.azulEscuro],
  verde: [duo.verde, duo.verdeEscuro],
  vermelho: [duo.vermelho, duo.vermelhoEscuro],
  roxo: [duo.roxo, duo.roxoEscuro],
  laranja: [duo.laranja, duo.laranjaEscuro],
  amarelo: [duo.amarelo, duo.amareloEscuro],
  rosa: [duo.rosa, duo.rosaEscuro],
} as const;
export type CorRoupa = keyof typeof ROUPAS;

export type Aparencia = {
  pele: Pele;
  cabelo: Cabelo;
  corCabelo: CorCabelo;
  camisa: CorRoupa;
  capa: CorRoupa;
  oculos: boolean;
};

export const APARENCIA_PADRAO: Aparencia = { pele: 'p3', cabelo: 'curto', corCabelo: 'castanho', camisa: 'azul', capa: 'amarelo', oculos: false };

/** Aparência dos adultos nas cenas (sem capa, outra roupa). */
export const APARENCIA_ADULTO: Aparencia = { pele: 'p4', cabelo: 'longo', corCabelo: 'preto', camisa: 'verde', capa: 'verde', oculos: true };

/** Garante uma aparência válida (dados antigos ou corrompidos voltam ao padrão, campo por campo). */
export function aparenciaValida(a: Partial<Record<keyof Aparencia, unknown>> | null | undefined): Aparencia {
  const v = a ?? {};
  return {
    pele: (typeof v.pele === 'string' && v.pele in PELES ? v.pele : APARENCIA_PADRAO.pele) as Pele,
    cabelo: (CABELOS as readonly unknown[]).includes(v.cabelo) ? (v.cabelo as Cabelo) : APARENCIA_PADRAO.cabelo,
    corCabelo: (typeof v.corCabelo === 'string' && v.corCabelo in CORES_CABELO ? v.corCabelo : APARENCIA_PADRAO.corCabelo) as CorCabelo,
    camisa: (typeof v.camisa === 'string' && v.camisa in ROUPAS ? v.camisa : APARENCIA_PADRAO.camisa) as CorRoupa,
    capa: (typeof v.capa === 'string' && v.capa in ROUPAS ? v.capa : APARENCIA_PADRAO.capa) as CorRoupa,
    oculos: typeof v.oculos === 'boolean' ? v.oculos : APARENCIA_PADRAO.oculos,
  };
}

/** Escurece uma cor "#RRGGBB" (0 a 1). Usado para as sombras chapadas do desenho. */
/** Mistura a cor com branco (0 = igual, 1 = branco). Usado nos brilhos do cabelo e da roupa. */
export function clarear(cor: string, quanto: number) {
  const n = parseInt(cor.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (255 - c) * quanto)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export function escurecer(cor: string, quanto: number) {
  const n = parseInt(cor.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 - quanto))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
