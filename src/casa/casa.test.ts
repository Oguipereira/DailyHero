/// <reference types="node" />
/**
 * Testes da casa isométrica e das tarefas (rode com `npm test`):
 * todo lugar de tarefa e todo móvel precisa ser alcançável andando, o caminho nunca atravessa parede,
 * o toque na tela cai no quadradinho certo e cada tarefa tem 3 passos animados.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { HABITOS } from '../data/catalogo';

// casaIso.ts usa require() das imagens (.webp): no Node, a imagem vira só o caminho do arquivo.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Modulo = require('module') as { _extensions: Record<string, (m: { exports: unknown }, f: string) => void> };
Modulo._extensions['.webp'] = (m, f) => {
  m.exports = f;
};
// eslint-disable-next-line @typescript-eslint/no-require-imports
const iso = require('./casaIso') as typeof import('./casaIso');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const mundo = require('./mundo') as typeof import('./mundo');
const { N, OCUPADO, OBJETOS_ISO, CAMADAS, INICIO, HEROI_FOLHA } = iso;
const { andavel, caminho, passa, trechos, comodoDe, paraTela, doChao, objetoNoPonto, naFrenteDoHeroi } = mundo;

test('grade: tamanho certo e herói começa em lugar andável', () => {
  assert.equal(OCUPADO.length, N);
  for (const l of OCUPADO) assert.match(l, new RegExp(`^[01]{${N}}$`));
  assert.ok(andavel(INICIO));
});

test('toda tarefa tem um móvel na casa, no cômodo certo, com chegada alcançável e encostada nele', () => {
  for (const h of HABITOS) {
    const o = OBJETOS_ISO.find((x) => x.tarefa === h.id);
    assert.ok(o, `${h.id}: falta o móvel da tarefa`);
    assert.ok(andavel(o.chegada), `${h.id}: a chegada precisa ser andável`);
    assert.ok(caminho(INICIO, o.chegada), `${h.id}: não dá para chegar andando`);
    assert.equal(comodoDe(o.chegada), h.comodo, `${h.id}: está no cômodo errado`);
    const encostada = o.chegada.x >= o.pe[0] - 1 && o.chegada.x <= o.pe[2] + 1 && o.chegada.z >= o.pe[1] - 1 && o.chegada.z <= o.pe[3] + 1;
    assert.ok(encostada, `${h.id}: a chegada está longe do móvel`);
  }
});

test('todo móvel dá para alcançar, e o caminho só anda para o vizinho, sem atravessar parede', () => {
  const destinos = OBJETOS_ISO.map((o) => o.chegada);
  for (const a of destinos)
    for (const b of destinos) {
      const c = caminho(a, b);
      assert.ok(c, `sem caminho de ${a.x},${a.z} até ${b.x},${b.z}`);
      let atual = a;
      for (const p of c) {
        assert.equal(Math.abs(p.x - atual.x) + Math.abs(p.z - atual.z), 1);
        assert.ok(andavel(p));
        assert.ok(passa(atual, p), `atravessou parede em ${atual.x},${atual.z} -> ${p.x},${p.z}`);
        atual = p;
      }
      const t = trechos(a, c);
      if (c.length) assert.deepEqual(t[t.length - 1].ate, b);
      assert.equal(t.reduce((s, x) => s + x.passos.length, 0), c.length);
    }
  // parede entre o quarto (x 4) e o banheiro (x 5) fora da porta
  assert.equal(passa({ x: 4, z: 0 }, { x: 5, z: 0 }), false);
  assert.equal(passa({ x: 4, z: 2 }, { x: 5, z: 2 }), true);
});

test('quintal: dá para sair pela porta da sala e pela da cozinha, e não pela parede', () => {
  const { CASA } = iso;
  assert.equal(comodoDe({ x: 12, z: 12 }), 'Quintal');
  assert.ok(caminho(INICIO, { x: 12, z: 12 }), 'o quintal precisa ser alcançável');
  assert.equal(passa({ x: 2, z: CASA - 1 }, { x: 2, z: CASA }), true, 'porta da sala');
  assert.equal(passa({ x: 3, z: CASA - 1 }, { x: 3, z: CASA }), false, 'parede da sala');
  assert.equal(passa({ x: CASA - 1, z: 7 }, { x: CASA, z: 7 }), true, 'porta da cozinha');
  assert.equal(passa({ x: CASA - 1, z: 3 }, { x: CASA, z: 3 }), false, 'parede do banheiro');
});

test('toque: tela -> chão volta para o mesmo ponto, e tocar no meio de um móvel acha o móvel', () => {
  for (const [x, z] of [[0.5, 0.5], [3.2, 7.7], [9.5, 9.5]]) {
    const [px, py] = paraTela(x, z);
    const c = doChao(px, py);
    assert.ok(Math.abs(c.x - x) < 1e-6 && Math.abs(c.z - z) < 1e-6);
  }
  for (const o of OBJETOS_ISO) {
    if (o.id === 'gato' || o.id === 'carrinho') continue; // pequenos, em cima de outra coisa
    const [x, y, l, a] = o.toque;
    // procura um ponto da máscara e confere que o toque ali cai neste móvel ou num que está na frente dele
    let achou = false;
    for (let yy = 0; yy < o.mascara.length && !achou; yy++)
      for (let xx = 0; xx < o.mascara[yy].length && !achou; xx++) {
        if (o.mascara[yy][xx] !== '1') continue;
        const px = x + xx * iso.PASSO_MASCARA + 3;
        const py = y + yy * iso.PASSO_MASCARA + 3;
        if (objetoNoPonto(px, py)?.id === o.id) achou = true;
      }
    assert.ok(achou, `${o.id}: não dá para tocar`);
    assert.ok(l > 0 && a > 0);
  }
});

test('profundidade: herói atrás da parede baixa fica escondido por ela; na frente, não', () => {
  const parede = CAMADAS.find((c) => c.id === 'px5_0');
  assert.ok(parede);
  assert.equal(naFrenteDoHeroi(parede.caixa, { x: 4, z: 1 }), true, 'no quarto, a parede x=5 fica na frente');
  assert.equal(naFrenteDoHeroi(parede.caixa, { x: 6, z: 1 }), false, 'no banheiro, a parede fica atrás');
  // a ordem das camadas é 0..n-1, sem repetir
  assert.deepEqual([...CAMADAS.map((c) => c.ordem)].sort((a, b) => a - b), CAMADAS.map((_, i) => i));
});

test('folha do herói: 4 direções e cada animação cabe na sua faixa de quadros', () => {
  assert.equal(HEROI_FOLHA.linhas.length, 4);
  for (const a of [HEROI_FOLHA.parado, HEROI_FOLHA.andar, HEROI_FOLHA.comemorar, HEROI_FOLHA.acenar]) {
    assert.ok(a[0] === 0 || a[0] === 1, 'faixa 0 ou 1');
    assert.ok(a[1] + a[2] <= HEROI_FOLHA.colunas, 'não passa do fim da faixa');
  }
});

test('coreografias: 3 passos por tarefa, tudo dentro do palco e com objetos que existem', async () => {
  const { COREOGRAFIAS, PALCO_A, PALCO_L, posicaoFinal } = await import('./coreografias');
  const { SPRITE_IDS } = await import('../jogos/sprites');
  for (const h of HABITOS) {
    const cenas = COREOGRAFIAS[h.id];
    assert.equal(cenas.length, 3, `${h.id}: precisa de 3 passos`);
    cenas.forEach((c, i) => {
      assert.ok(c.atores.length > 0 || c.heroi.de !== undefined || c.adulto, `${h.id} passo ${i + 1}: palco vazio`);
      for (const a of c.atores) {
        if ('sprite' in a.coisa) assert.ok((SPRITE_IDS as readonly string[]).includes(a.coisa.sprite), `${h.id}: sprite ${a.coisa.sprite} não existe`);
        for (const p of [{ x: a.x, y: a.y }, posicaoFinal(a)]) {
          assert.ok(p.x - a.tam / 2 >= -2 && p.x + a.tam / 2 <= PALCO_L + 2, `${h.id} passo ${i + 1}: sai do palco na horizontal`);
          assert.ok(p.y - a.tam / 2 >= -2 && p.y + a.tam / 2 <= PALCO_A + 4, `${h.id} passo ${i + 1}: sai do palco na vertical`);
        }
      }
      const temMovimento =
        c.heroi.de !== undefined || c.atores.some((a) => a.mov && a.mov.tipo !== 'parado') || c.atores.some((a) => 'desenho' in a.coisa && a.coisa.desenho === 'gotas');
      assert.ok(temMovimento, `${h.id} passo ${i + 1}: falta o gesto do passo`);
    });
  }
});
