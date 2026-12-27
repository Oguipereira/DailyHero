/**
 * Geradores de rodadas: sorteiam o conteúdo de cada jogo a partir do nível.
 * Funções puras (sem React): recebem `aleatorio` para os testes poderem repetir o mesmo sorteio.
 */
import { FIGURAS_MONTAR, FIGURAS_QUEBRA, MOMENTOS, OBJETOS, OBJETOS_CENA, OBJETOS_MEMORIA, OBJETOS_NOMEAR, PARES, type Momento } from './dados';
import { REGRAS, embaralhar, sortear, type Emocao, type Nivel } from './regras';
import { SPRITE_IDS, temVarianteCor, type SpriteId } from './sprites';

type Aleatorio = () => number;

/** Ordem embaralhada das peças/cartas que nunca vem já resolvida. */
export function ordemEmbaralhada(n: number, aleatorio: Aleatorio = Math.random): number[] {
  const base = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return base;
  const o = embaralhar(base, aleatorio);
  return o.every((v, i) => v === i) ? [...o.slice(1), o[0]] : o;
}

// ------------------------------------------------------------------ Emoções

export type RodadaEmocao = { certa: Emocao; opcoes: Emocao[] };

/** 5 rodadas: todas as emoções do nível aparecem e a mesma nunca vem 3 vezes seguidas. */
export function rodadasEmocoes(nivel: Nivel, aleatorio: Aleatorio = Math.random): RodadaEmocao[] {
  const { emocoes, opcoes } = REGRAS.emocoes.niveis[nivel];
  const n = REGRAS.emocoes.rodadas;
  let lista: Emocao[] = [];
  while (lista.length < n) lista = [...lista, ...embaralhar(emocoes, aleatorio)];
  lista = lista.slice(0, n);
  for (let i = 2; i < lista.length; i++) {
    if (lista[i] === lista[i - 1] && lista[i] === lista[i - 2]) {
      const j = lista.findIndex((e, k) => k !== i && e !== lista[i]);
      if (j >= 0) [lista[i], lista[j]] = [lista[j], lista[i]];
    }
  }
  return lista.map((certa) => ({
    certa,
    opcoes: embaralhar([certa, ...sortear(emocoes.filter((e) => e !== certa), opcoes - 1, aleatorio)], aleatorio),
  }));
}

// ------------------------------------------------------------------ Memória

export type CartaMemoria = { chave: number; id: SpriteId };

export function cartasMemoria(nivel: Nivel, aleatorio: Aleatorio = Math.random): CartaMemoria[] {
  const nPares = REGRAS.memoria.niveis[nivel].cartas / 2;
  const objs = sortear(OBJETOS_MEMORIA, nPares, aleatorio);
  return embaralhar([...objs, ...objs], aleatorio).map((id, chave) => ({ chave, id }));
}

// ------------------------------------------------------------------ Associação

export type RodadaAssociacao = { modelo: SpriteId; certa: SpriteId; opcoes: SpriteId[] };

export function rodadasAssociacao(nivel: Nivel, aleatorio: Aleatorio = Math.random): RodadaAssociacao[] {
  const { opcoes, parecido } = REGRAS.associacao.niveis[nivel];
  const pares = sortear(PARES, REGRAS.associacao.rodadas, aleatorio);
  return pares.map(([a, b]) => {
    const [modelo, certa] = aleatorio() < 0.5 ? [a, b] : [b, a];
    const cat = OBJETOS[certa].categoria;
    const proibidos = new Set<SpriteId>([modelo, certa]);
    const outros = SPRITE_IDS.filter((id) => !proibidos.has(id) && OBJETOS[id].categoria !== cat && OBJETOS[id].categoria !== OBJETOS[modelo].categoria);
    const distratores: SpriteId[] = [];
    if (parecido) {
      const mesmo = SPRITE_IDS.filter((id) => !proibidos.has(id) && OBJETOS[id].categoria === cat);
      distratores.push(...sortear(mesmo, 1, aleatorio));
    }
    distratores.push(...sortear(outros, opcoes - 1 - distratores.length, aleatorio));
    return { modelo, certa, opcoes: embaralhar([certa, ...distratores], aleatorio) };
  });
}

// ------------------------------------------------------------------ Ache as diferenças

/** Objeto num lugar da cena; `cor` = versão de outra cor (diferença sutil); null = lugar vazio. */
export type ItemCena = { id: SpriteId; cor?: boolean } | null;
export type TipoDiferenca = 'cor' | 'sumiu' | 'trocou';
export type CenaDiferencas = { cols: number; lins: number; modelo: SpriteId[]; copia: ItemCena[]; difs: number[]; tipos: TipoDiferenca[] };

export function cenaDiferencas(nivel: Nivel, aleatorio: Aleatorio = Math.random): CenaDiferencas {
  const { cols, lins, difs, sutis } = REGRAS.diferencas.niveis[nivel];
  const n = cols * lins;
  const modelo = sortear(OBJETOS_CENA, n, aleatorio);
  const fora = OBJETOS_CENA.filter((id) => !modelo.includes(id));
  const lugares = sortear(Array.from({ length: n }, (_, i) => i), difs, aleatorio).sort((x, y) => x - y);
  const copia: ItemCena[] = modelo.map((id) => ({ id }));
  // As "de cor" ficam com quem tem troca de cor definida; as outras alternam entre sumir e trocar de objeto.
  const tipos: TipoDiferenca[] = [];
  const ordem = embaralhar(lugares, aleatorio);
  ordem.forEach((lugar, k) => {
    const id = modelo[lugar];
    let tipo: TipoDiferenca = k < sutis && temVarianteCor(id) ? 'cor' : k % 2 === 0 ? 'sumiu' : 'trocou';
    if (tipo === 'trocou' && fora.length === 0) tipo = 'sumiu';
    if (tipo === 'cor') copia[lugar] = { id, cor: true };
    else if (tipo === 'sumiu') copia[lugar] = null;
    else copia[lugar] = { id: fora.splice(Math.floor(aleatorio() * fora.length), 1)[0] };
    tipos[lugares.indexOf(lugar)] = tipo;
  });
  return { cols, lins, modelo, copia, difs: lugares, tipos };
}

// ------------------------------------------------------------------ Nomear objetos

export type RodadaNomear = { certa: SpriteId; opcoes: SpriteId[] };

export function rodadasNomear(nivel: Nivel, aleatorio: Aleatorio = Math.random): RodadaNomear[] {
  const { opcoes, mesmaCategoria } = REGRAS.nomear.niveis[nivel];
  const alvos = sortear(OBJETOS_NOMEAR, REGRAS.nomear.rodadas, aleatorio);
  return alvos.map((certa) => {
    const cat = OBJETOS[certa].categoria;
    const resto = OBJETOS_NOMEAR.filter((id) => id !== certa);
    const mesmo = resto.filter((id) => OBJETOS[id].categoria === cat);
    const diferentes = resto.filter((id) => OBJETOS[id].categoria !== cat);
    let distratores: SpriteId[];
    if (mesmaCategoria) {
      const a = sortear(mesmo, opcoes - 1, aleatorio);
      distratores = [...a, ...sortear(diferentes, opcoes - 1 - a.length, aleatorio)];
    } else {
      // Bem diferentes: cada distrator de um cômodo diferente quando der.
      const porCat = new Map<string, SpriteId[]>();
      for (const id of embaralhar(diferentes, aleatorio)) porCat.set(OBJETOS[id].categoria, [...(porCat.get(OBJETOS[id].categoria) ?? []), id]);
      distratores = [...porCat.values()].map((l) => l[0]).slice(0, opcoes - 1);
      if (distratores.length < opcoes - 1) distratores.push(...sortear(diferentes.filter((id) => !distratores.includes(id)), opcoes - 1 - distratores.length, aleatorio));
    }
    return { certa, opcoes: embaralhar([certa, ...distratores], aleatorio) };
  });
}

// ------------------------------------------------------------------ Organizar o dia

export type RodadaOrganizar = { certa: Momento[]; embaralhada: Momento[] };

/** Cada rodada: alguns momentos do dia, na ordem certa, e a mesma lista embaralhada (nunca já resolvida). */
export function rodadasOrganizar(nivel: Nivel, aleatorio: Aleatorio = Math.random): RodadaOrganizar[] {
  const { itens, variar } = REGRAS.organizar.niveis[nivel];
  const ultimo = MOMENTOS.length - 1;
  const vistas = new Set<string>();
  return Array.from({ length: REGRAS.organizar.rodadas }, () => {
    let idx: number[] = [];
    for (let tentativa = 0; tentativa < 12; tentativa++) {
      if (!variar) {
        // Começo e fim bem marcados (acordar/café e banho/dormir) e o meio sorteado.
        const ini = Math.floor(aleatorio() * 2);
        const fim = ultimo - Math.floor(aleatorio() * 2);
        const meio = sortear(Array.from({ length: fim - ini - 1 }, (_, i) => ini + 1 + i), itens - 2, aleatorio);
        idx = [ini, ...meio, fim].sort((x, y) => x - y);
      } else {
        idx = sortear(Array.from({ length: MOMENTOS.length }, (_, i) => i), itens, aleatorio).sort((x, y) => x - y);
      }
      if (!vistas.has(idx.join())) break;
    }
    vistas.add(idx.join());
    const certa = idx.map((i) => MOMENTOS[i]);
    const ordem = ordemEmbaralhada(certa.length, aleatorio);
    return { certa, embaralhada: ordem.map((i) => certa[i]) };
  });
}

// ------------------------------------------------------------------ Figuras e quebra-cabeça

export function figurasDaSessao(qual: 'montar' | 'quebra', n: number, aleatorio: Aleatorio = Math.random) {
  return sortear(qual === 'montar' ? FIGURAS_MONTAR : FIGURAS_QUEBRA, n, aleatorio);
}
