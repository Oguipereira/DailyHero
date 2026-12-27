/// <reference types="node" />
/**
 * Testes automáticos dos jogos: rode com `npm test`.
 * Conferem as regras de nível, os sprites e, em centenas de sorteios, se os geradores de rodadas
 * sempre entregam algo jogável (resposta certa presente, sem opção repetida, nunca já resolvido).
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { MOMENTOS, OBJETOS, OBJETOS_CENA, PARES } from './dados';
import { cartasMemoria, cenaDiferencas, ordemEmbaralhada, rodadasAssociacao, rodadasEmocoes, rodadasNomear, rodadasOrganizar } from './geradores';
import { DICA_SEG, NIVEL_MAX, REGRAS, nivelValido, proximoNivel, type Nivel, type ResultadoJogo } from './regras';
import { COM_VARIANTE_COR, SPRITE_IDS, TAM_IMAGEM, temVarianteCor } from './sprites';

/** Sorteio repetível (mulberry32), para o teste dar sempre o mesmo resultado. */
function semente(s: number) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const NIVEIS: Nivel[] = [1, 2, 3, 4, 5];
const SORTEIOS = 300;
const unicos = <T,>(l: T[]) => new Set(l).size === l.length;

const res = (p: Partial<ResultadoJogo>): ResultadoJogo => ({ acertosDePrimeira: 5, independentes: 5, rodadas: 5, tentativas: 5, ajudas: 0, segundos: 30, ...p });

const PASTA_SPRITES = join(__dirname, '..', '..', 'assets', 'sprites');
/** Largura e altura de um PNG, lidas do cabeçalho do arquivo. */
function tamanhoPng(caminho: string) {
  const b = readFileSync(caminho);
  assert.equal(b.toString('ascii', 1, 4), 'PNG', `${caminho} não é PNG`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

test('sprites: todo objeto tem imagem quadrada no tamanho padrão e está registrado', () => {
  for (const id of SPRITE_IDS) {
    const arq = join(PASTA_SPRITES, `${id}.png`);
    assert.ok(existsSync(arq), `falta assets/sprites/${id}.png`);
    assert.deepEqual(tamanhoPng(arq), { w: TAM_IMAGEM, h: TAM_IMAGEM }, `${id}.png fora do tamanho (rode scripts/preparar_sprites.py)`);
    assert.ok(OBJETOS[id], `${id}: falta registrar em dados.ts`);
  }
});

test('sprites: versões de outra cor existem para os objetos das diferenças', () => {
  for (const id of COM_VARIANTE_COR) assert.ok(existsSync(join(PASTA_SPRITES, `${id}-cor.png`)), `falta assets/sprites/${id}-cor.png`);
  for (const id of OBJETOS_CENA) assert.ok(temVarianteCor(id), `${id} aparece nas diferenças mas não tem versão de outra cor`);
});

test('imagens.ts lista todos os arquivos', () => {
  const codigo = readFileSync(join(__dirname, 'imagens.ts'), 'utf8');
  for (const id of SPRITE_IDS) assert.ok(codigo.includes(`sprites/${id}.png`), `imagens.ts: falta ${id}`);
  for (const id of COM_VARIANTE_COR) assert.ok(codigo.includes(`sprites/${id}-cor.png`), `imagens.ts: falta ${id}-cor`);
});

test('regras: todo jogo tem os 5 níveis e a dica fica mais demorada', () => {
  for (const [jogo, r] of Object.entries(REGRAS)) for (const n of NIVEIS) assert.ok(r.niveis[n], `${jogo}: falta o nível ${n}`);
  let antes = 0;
  for (const n of NIVEIS) {
    const s = DICA_SEG[n] ?? Infinity;
    assert.ok(s > antes, 'a dica deve demorar mais a cada nível');
    antes = s;
  }
  assert.equal(nivelValido(9), NIVEL_MAX);
  assert.equal(nivelValido('x'), 1);
  assert.equal(nivelValido(0), 1);
});

test('progressão: sobe só com 2 sessões boas seguidas', () => {
  const boa = res({});
  const p1 = proximoNivel(1, boa, 0);
  assert.deepEqual(p1, { nivel: 1, seguidas: 1 });
  const p2 = proximoNivel(1, boa, p1.seguidas);
  assert.deepEqual(p2, { nivel: 2, seguidas: 0 });
  // Uma sessão média no meio zera a contagem.
  const media = res({ independentes: 3, acertosDePrimeira: 4 });
  assert.deepEqual(proximoNivel(2, media, 1), { nivel: 2, seguidas: 0 });
  // Acertou de primeira, mas com dica: não conta como sessão boa.
  assert.deepEqual(proximoNivel(2, res({ independentes: 2, ajudas: 3 }), 1), { nivel: 2, seguidas: 0 });
});

test('progressão: desce na hora quando está difícil, nunca abaixo de 1 nem acima de 5', () => {
  const ruim = res({ acertosDePrimeira: 1, independentes: 0 });
  assert.equal(proximoNivel(3, ruim, 1).nivel, 2);
  assert.equal(proximoNivel(1, ruim).nivel, 1);
  assert.equal(proximoNivel(5, res({}), 1).nivel, 5);
});

test('emoções: resposta certa sempre entre as opções, sem repetir, nunca 3 iguais seguidas', () => {
  for (const n of NIVEIS)
    for (let s = 0; s < SORTEIOS; s++) {
      const rs = rodadasEmocoes(n, semente(s));
      const cfg = REGRAS.emocoes.niveis[n];
      assert.equal(rs.length, REGRAS.emocoes.rodadas);
      rs.forEach((r, i) => {
        assert.equal(r.opcoes.length, cfg.opcoes);
        assert.ok(r.opcoes.includes(r.certa));
        assert.ok(unicos(r.opcoes));
        for (const o of r.opcoes) assert.ok((cfg.emocoes as readonly string[]).includes(o));
        if (i >= 2) assert.ok(!(r.certa === rs[i - 1].certa && r.certa === rs[i - 2].certa));
      });
    }
});

test('memória: cada objeto aparece exatamente 2 vezes', () => {
  for (const n of NIVEIS)
    for (let s = 0; s < SORTEIOS; s++) {
      const cartas = cartasMemoria(n, semente(s));
      assert.equal(cartas.length, REGRAS.memoria.niveis[n].cartas);
      const cont = new Map<string, number>();
      for (const c of cartas) cont.set(c.id, (cont.get(c.id) ?? 0) + 1);
      for (const v of cont.values()) assert.equal(v, 2);
    }
});

test('associação: a certa combina com o modelo, o modelo não vira opção, sem repetir', () => {
  const combina = (a: string, b: string) => PARES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (const n of NIVEIS)
    for (let s = 0; s < SORTEIOS; s++) {
      const cfg = REGRAS.associacao.niveis[n];
      for (const r of rodadasAssociacao(n, semente(s))) {
        assert.ok(combina(r.modelo, r.certa));
        assert.equal(r.opcoes.length, cfg.opcoes);
        assert.ok(r.opcoes.includes(r.certa));
        assert.ok(!r.opcoes.includes(r.modelo));
        assert.ok(unicos(r.opcoes));
        const outrasQueCombinam = r.opcoes.filter((o) => o !== r.certa && combina(r.modelo, o));
        assert.equal(outrasQueCombinam.length, 0, 'só uma opção pode combinar');
        if (cfg.parecido) assert.ok(r.opcoes.some((o) => o !== r.certa && OBJETOS[o].categoria === OBJETOS[r.certa].categoria));
      }
    }
});

test('diferenças: a cópia muda exatamente nos lugares marcados', () => {
  for (const n of NIVEIS)
    for (let s = 0; s < SORTEIOS; s++) {
      const c = cenaDiferencas(n, semente(s));
      const cfg = REGRAS.diferencas.niveis[n];
      assert.equal(c.modelo.length, cfg.cols * cfg.lins);
      assert.ok(unicos(c.modelo));
      assert.equal(c.difs.length, cfg.difs);
      c.copia.forEach((item, i) => {
        const mudou = item === null || item.id !== c.modelo[i] || !!item.cor;
        assert.equal(mudou, c.difs.includes(i), `lugar ${i}`);
      });
      assert.equal(c.tipos.filter((t) => t === 'cor').length, cfg.sutis);
    }
});

test('nomear: alvos diferentes em cada rodada e resposta certa sempre presente', () => {
  for (const n of NIVEIS)
    for (let s = 0; s < SORTEIOS; s++) {
      const rs = rodadasNomear(n, semente(s));
      const cfg = REGRAS.nomear.niveis[n];
      assert.ok(unicos(rs.map((r) => r.certa)));
      for (const r of rs) {
        assert.equal(r.opcoes.length, cfg.opcoes);
        assert.ok(r.opcoes.includes(r.certa));
        assert.ok(unicos(r.opcoes));
      }
    }
});

test('organizar o dia: momentos em ordem e a lista embaralhada nunca vem resolvida', () => {
  const pos = (id: string) => MOMENTOS.findIndex((m) => m.id === id);
  for (const n of NIVEIS)
    for (let s = 0; s < SORTEIOS; s++)
      for (const r of rodadasOrganizar(n, semente(s))) {
        assert.equal(r.certa.length, REGRAS.organizar.niveis[n].itens);
        for (let i = 1; i < r.certa.length; i++) assert.ok(pos(r.certa[i].id) > pos(r.certa[i - 1].id));
        assert.notDeepEqual(r.embaralhada, r.certa);
        assert.deepEqual([...r.embaralhada].sort((a, b) => pos(a.id) - pos(b.id)), r.certa);
      }
});

test('peças: ordem embaralhada nunca já resolvida', () => {
  for (let n = 2; n <= 9; n++)
    for (let s = 0; s < SORTEIOS; s++) {
      const o = ordemEmbaralhada(n, semente(s));
      assert.equal(o.length, n);
      assert.ok(unicos(o));
      assert.ok(!o.every((v, i) => v === i));
    }
});
