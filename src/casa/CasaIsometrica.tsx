import { Image } from 'expo-image';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { HABITOS, type HabitoId } from '@/data/catalogo';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { Sprite, useNarracao } from '@/jogos/kit';
import { FISICA } from '@/jogos/regras';
import type { SpriteId } from '@/jogos/sprites';
import { arte, cores, fontes } from '@/theme/tokens';

import { CAMADAS, CASA_TAM, HEROI_FOLHA, IMG_FUNDO, INICIO, OBJETOS_ISO, PROJ, type ObjetoIso } from './casaIso';
import {
  andavelMaisPerto,
  caminho,
  comodoDe,
  direcaoPara,
  doChao,
  naFrenteDoHeroi,
  objetoNoPonto,
  paraTela,
  trechos,
  type Direcao,
  type Ponto,
  type Trecho,
} from './mundo';

/** Velocidade do herói, em quadradinhos por segundo (calmo, sem demorar). */
const VELOCIDADE = 3.2;
/** Tempo de cada quadro da caminhada (8 quadros = 2 passos). */
const QUADRO_ANDAR_MS = 85;
/** Tempo de cada quadro da comemoração (6 quadros, duas vezes). */
const QUADRO_FESTA_MS = 95;
/** Sem andar até a tarefa por esse tempo, aparece o caminho pontilhado (dica). */
const DICA_CAMINHO_MS = 6000;
const BALAO_MS = 2600;
/** O herói é desenhado um pouco maior que a escala da casa, para a criança enxergar bem. */
const ESCALA_HEROI = 1.3;
/** Altura do chão (o topo dos pisos). */
const CHAO = 0.03;

/** Desenho do balão de cada tarefa (os mesmos objetos dos jogos). */
const ICONE_TAREFA: Partial<Record<HabitoId, SpriteId>> = {
  arrumar: 'camiseta',
  quarto: 'travesseiro',
  dentes: 'escova',
  higiene: 'toalha',
  banho: 'chuveiro',
  maos: 'sabonete',
  comer: 'prato',
  brincar: 'bola',
};

type Alvo = { tipo: 'objeto'; obj: ObjetoIso } | { tipo: 'chao' };
type Balao = { texto: string; obj: ObjetoIso; chave: number };
type Modo = 'parado' | 'andar' | 'festa';

let posicaoGuardada: Ponto | null = null;

export type CasaIsoRef = { irAteTarefa: () => void };

const LINHA: Record<Direcao, number> = { dir: 0, baixo: 1, esq: 2, cima: 3 };
const centroObj = (o: ObjetoIso) => ({ x: (o.pe[0] + o.pe[2] + 1) / 2 - 0.5, z: (o.pe[1] + o.pe[3] + 1) / 2 - 0.5 });

/**
 * A casa como uma maquete isométrica (renderizada em 3D) onde o herói anda.
 * - Tocar no chão ou num móvel faz o herói andar até lá, desviando de paredes e móveis.
 * - A tarefa de agora tem o anel dourado no chão e o balão com o desenho dela. Chegando, o herói comemora e a tarefa abre.
 * - Tocar em outros móveis mostra e fala o nome (explorar não conta como erro).
 * - Parado 6 s sem ir à tarefa: aparece o caminho pontilhado.
 * - O herói passa atrás dos móveis e das paredes baixas (cada móvel é uma camada ordenada com ele).
 * Com "reduzir movimento": o herói aparece direto no destino e nada pulsa.
 */
export const CasaIsometrica = forwardRef<CasaIsoRef, { habitos: HabitoId[]; atual: number; largura: number; aoChegarNaTarefa: (id: HabitoId) => void }>(
  function CasaIsometrica({ habitos, atual, largura, aoChegarNaTarefa }, ref) {
    const k = largura / CASA_TAM[0];
    const altura = CASA_TAM[1] * k;
    const reduzido = useMovimentoReduzido();
    const falar = useNarracao();

    const idAtual: HabitoId | null = atual < habitos.length ? habitos[atual] : null;
    const habitoAtual = idAtual ? HABITOS.find((h) => h.id === idAtual) : undefined;
    const objAtual = idAtual ? OBJETOS_ISO.find((o) => o.tarefa === idAtual) : undefined;

    // ---------- herói
    const inicio = atual === 0 ? INICIO : (posicaoGuardada ?? INICIO);
    const hx = useSharedValue(inicio.x + 0.5);
    const hz = useSharedValue(inicio.z + 0.5);
    const posRef = useRef<Ponto>(inicio);
    const [tile, setTile] = useState<Ponto>(inicio); // quadradinho do herói (para saber quem fica na frente)
    const caminhadaRef = useRef(0);
    const trechoRef = useRef<Trecho | null>(null);
    const timersTile = useRef<ReturnType<typeof setTimeout>[]>([]);
    const [modo, setModo] = useState<Modo>('parado');
    const [dir, setDir] = useState<Direcao>('baixo');
    const [coluna, setColuna] = useState(HEROI_FOLHA.parado);
    const [balao, setBalao] = useState<Balao | null>(null);
    const [parado, setParado] = useState(false);
    const navegandoRef = useRef(false);
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const depois = (ms: number, fn: () => void) => {
      timers.current.push(setTimeout(fn, ms));
    };
    useEffect(
      () => () => {
        timers.current.forEach(clearTimeout);
        timersTile.current.forEach(clearTimeout);
      },
      [],
    );

    // Quadros da folha: caminhada em ciclo; comemoração duas vezes; parado = quadro 0.
    useEffect(() => {
      if (modo === 'parado') {
        setColuna(HEROI_FOLHA.parado);
        return;
      }
      const [ini, fim] = modo === 'andar' ? HEROI_FOLHA.andar : HEROI_FOLHA.comemorar;
      if (reduzido) {
        setColuna(modo === 'andar' ? HEROI_FOLHA.parado : ini + 2);
        return;
      }
      let i = 0;
      setColuna(ini);
      const id = setInterval(
        () => {
          i += 1;
          if (modo === 'festa' && i >= (fim - ini) * 2) {
            clearInterval(id);
            setColuna(ini + 2);
            return;
          }
          setColuna(ini + (i % (fim - ini)));
        },
        modo === 'andar' ? QUADRO_ANDAR_MS : QUADRO_FESTA_MS,
      );
      return () => clearInterval(id);
    }, [modo, reduzido]);

    // Nova tarefa (voltou da tela da tarefa): fala o que é agora e zera a dica.
    useEffect(() => {
      navegandoRef.current = false;
      setModo('parado');
      setDir('baixo');
      setParado(false);
      if (habitoAtual) falar(`Agora: ${habitoAtual.nome}. ${habitoAtual.dica}.`);
    }, [idAtual]); // eslint-disable-line react-hooks/exhaustive-deps

    // Dica: depois de um tempo parado sem ir à tarefa, mostra o caminho.
    useEffect(() => {
      setParado(false);
      if (modo !== 'parado' || !objAtual) return;
      const id = setTimeout(() => setParado(true), DICA_CAMINHO_MS);
      return () => clearTimeout(id);
    }, [modo, objAtual, idAtual]);

    useEffect(() => {
      if (!balao) return;
      const id = setTimeout(() => setBalao(null), BALAO_MS);
      return () => clearTimeout(id);
    }, [balao]);

    // ---------- chegada
    const chegou = useCallback(
      (alvo: Alvo) => {
        const pos = posRef.current;
        posicaoGuardada = pos;
        setTile(pos);
        if (alvo.tipo === 'chao') {
          setModo('parado');
          return;
        }
        const o = alvo.obj;
        setDir(direcaoPara(pos, centroObj(o)));
        const indice = o.tarefa ? habitos.indexOf(o.tarefa as HabitoId) : -1;
        const h = indice >= 0 ? HABITOS.find((x) => x.id === o.tarefa) : undefined;
        if (h && o.tarefa === idAtual) {
          if (navegandoRef.current) return;
          navegandoRef.current = true;
          setModo('festa');
          falar(`Chegou! ${h.nome}.`);
          depois(reduzido ? 400 : QUADRO_FESTA_MS * 12 + 150, () => aoChegarNaTarefa(h.id));
          return;
        }
        setModo('parado');
        if (h && indice < atual) {
          setBalao({ texto: 'Já fez!', obj: o, chave: Date.now() });
          falar(`${h.nome}. Já fez!`);
        } else if (h) {
          setBalao({ texto: `${h.nome} · depois`, obj: o, chave: Date.now() });
          falar(`${h.nome}. Isso é depois.`);
        } else {
          setBalao({ texto: o.nome, obj: o, chave: Date.now() });
          falar(o.nome);
        }
      },
      [habitos, atual, idAtual, falar, reduzido, aoChegarNaTarefa],
    );

    // ---------- andar
    const executar = useCallback(
      (lista: Trecho[], i: number, id: number, alvo: Alvo) => {
        if (id !== caminhadaRef.current) return;
        if (i > 0) posRef.current = lista[i - 1].ate;
        if (i >= lista.length) {
          trechoRef.current = null;
          chegou(alvo);
          return;
        }
        const s = lista[i];
        trechoRef.current = s;
        setDir(s.dir);
        const horizontal = s.dir === 'dir' || s.dir === 'esq';
        const agora = horizontal ? hx.value - 0.5 : hz.value - 0.5;
        const alvoV = horizontal ? s.ate.x : s.ate.z;
        const duracao = (Math.abs(alvoV - agora) / VELOCIDADE) * 1000;
        // Troca o "quadradinho do herói" na metade de cada passo (para passar atrás dos móveis na hora certa).
        timersTile.current.forEach(clearTimeout);
        timersTile.current = s.passos.map((p, n) => setTimeout(() => setTile(p), ((n + 0.5) / s.passos.length) * duracao));
        const proximo = (ok?: boolean) => {
          'worklet';
          if (ok) scheduleOnRN(executar, lista, i + 1, id, alvo);
        };
        const cfg = { duration: duracao, easing: Easing.linear };
        if (horizontal) hx.value = withTiming(alvoV + 0.5, cfg, proximo);
        else hz.value = withTiming(alvoV + 0.5, cfg, proximo);
      },
      [chegou, hx, hz],
    );

    const irPara = useCallback(
      (alvo: Alvo, destino: Ponto) => {
        if (navegandoRef.current) return;
        const id = ++caminhadaRef.current;
        setBalao(null);
        timersTile.current.forEach(clearTimeout);

        if (reduzido) {
          if (!caminho(posRef.current, destino)) return;
          cancelAnimation(hx);
          cancelAnimation(hz);
          setDir(direcaoPara(posRef.current, destino));
          hx.value = destino.x + 0.5;
          hz.value = destino.z + 0.5;
          posRef.current = destino;
          setTile(destino);
          depois(150, () => id === caminhadaRef.current && chegou(alvo));
          return;
        }

        const lista: Trecho[] = [];
        let de = posRef.current;
        const meio = trechoRef.current;
        if (meio) {
          // Estava andando: termina o quadradinho em que está e só então muda de rumo.
          const x = hx.value - 0.5;
          const z = hz.value - 0.5;
          const frente: Ponto =
            meio.dir === 'dir'
              ? { x: Math.ceil(x - 0.001), z: Math.round(z) }
              : meio.dir === 'esq'
                ? { x: Math.floor(x + 0.001), z: Math.round(z) }
                : meio.dir === 'baixo'
                  ? { x: Math.round(x), z: Math.ceil(z - 0.001) }
                  : { x: Math.round(x), z: Math.floor(z + 0.001) };
          cancelAnimation(hx);
          cancelAnimation(hz);
          if (Math.abs(frente.x - x) + Math.abs(frente.z - z) > 0.01) lista.push({ ate: frente, dir: meio.dir, passos: [frente] });
          else {
            hx.value = frente.x + 0.5;
            hz.value = frente.z + 0.5;
          }
          de = frente;
          posRef.current = frente;
        }
        const passos = caminho(de, destino);
        if (!passos) {
          trechoRef.current = null;
          if (!lista.length) setModo('parado');
          return;
        }
        lista.push(...trechos(de, passos));
        setModo(lista.length ? 'andar' : 'parado');
        executar(lista, 0, id, alvo);
      },
      [reduzido, hx, hz, executar, chegou],
    );

    useImperativeHandle(ref, () => ({ irAteTarefa: () => objAtual && irPara({ tipo: 'objeto', obj: objAtual }, objAtual.chegada) }), [objAtual, irPara]);

    // ---------- toque
    const balaoAtual = useMemo(() => (objAtual ? posBalao(objAtual, k, 46) : null), [objAtual, k]);
    const tocar = useCallback(
      (sx: number, sy: number) => {
        // O balão da tarefa de agora também leva até ela.
        if (objAtual && balaoAtual && Math.abs(sx - balaoAtual.x) < 30 && sy > balaoAtual.y - 8 && sy < balaoAtual.y + 54) {
          irPara({ tipo: 'objeto', obj: objAtual }, objAtual.chegada);
          return;
        }
        const px = sx / k;
        const py = sy / k;
        const o = objetoNoPonto(px, py);
        if (o) {
          irPara({ tipo: 'objeto', obj: o }, o.chegada);
          return;
        }
        const chao = andavelMaisPerto(doChao(px, py));
        if (chao) irPara({ tipo: 'chao' }, chao);
      },
      [k, objAtual, balaoAtual, irPara],
    );
    const toque = useMemo(
      () =>
        Gesture.Tap()
          .maxDuration(600)
          .runOnJS(true)
          .onEnd((e, ok) => {
            if (ok) tocar(e.x, e.y);
          }),
      [tocar],
    );

    // ---------- desenho
    const [fw, fh] = HEROI_FOLHA.quadro;
    const kh = k * ESCALA_HEROI;
    const estiloHeroi = useAnimatedStyle(() => {
      const x = PROJ.origem[0] + hx.value * PROJ.X[0] + CHAO * PROJ.Y[0] + hz.value * PROJ.Z[0];
      const y = PROJ.origem[1] + hx.value * PROJ.X[1] + CHAO * PROJ.Y[1] + hz.value * PROJ.Z[1];
      return { transform: [{ translateX: x * k - HEROI_FOLHA.ancora[0] * kh }, { translateY: y * k - HEROI_FOLHA.ancora[1] * kh }] };
    });
    const linhaFolha = LINHA[modo === 'festa' ? (dir === 'cima' ? 'baixo' : dir === 'esq' ? 'dir' : dir) : dir];

    const pontinhos = useMemo(() => {
      if (!parado || !objAtual || modo !== 'parado') return [];
      return caminho(posRef.current, objAtual.chegada) ?? [];
    }, [parado, objAtual, modo]);

    const comodo = comodoDe(posRef.current);
    const tileW = 2 * PROJ.X[0] * k; // largura do losango de um quadradinho na tela

    return (
      <GestureDetector gesture={toque}>
        <View
          style={{ width: largura, height: altura }}
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Casa. O herói está ${comodo === 'Sala' || comodo === 'Cozinha' ? 'na' : 'no'} ${comodo.toLowerCase()}.${habitoAtual && objAtual ? ` A tarefa de agora é ${habitoAtual.nome}. Vá até: ${objAtual.nome.toLowerCase()}.` : ''}`}
          accessibilityHint="Toque na casa para o herói andar. Ou use o botão Ir até lá.">
          <Image source={IMG_FUNDO} style={[StyleSheet.absoluteFill, { zIndex: 0 }]} contentFit="fill" transition={0} accessible={false} />

          {/* No chão: anel da tarefa de agora e pontinhos do caminho (ficam embaixo dos móveis) */}
          {objAtual ? <AnelChao centro={paraTela(objAtual.chegada.x + 0.5, objAtual.chegada.z + 0.5, CHAO)} k={k} largura={tileW} reduzido={reduzido} /> : null}
          {pontinhos.slice(0, -1).map((p, i) => {
            const [x, y] = paraTela(p.x + 0.5, p.z + 0.5, CHAO);
            return <Pontinho key={`${p.x}-${p.z}`} x={x * k} y={y * k} atraso={i * 50} reduzido={reduzido} />;
          })}

          {/* Móveis e paredes baixas: os que ficam na frente do herói sobem de camada */}
          {CAMADAS.map((c) => (
            <Image
              key={c.id}
              source={c.fonte}
              contentFit="fill"
              transition={0}
              accessible={false}
              style={{
                position: 'absolute',
                left: c.img[0] * k,
                top: c.img[1] * k,
                width: c.img[2] * k,
                height: c.img[3] * k,
                zIndex: 10 + c.ordem + (naFrenteDoHeroi(c.caixa, tile) ? 100 : 0),
              }}
            />
          ))}

          {/* Herói (folha de quadros) */}
          <Animated.View pointerEvents="none" style={[styles.abs, { width: fw * kh, height: fh * kh, overflow: 'hidden', zIndex: 60 }, estiloHeroi]}>
            <Image
              source={HEROI_FOLHA.fonte}
              contentFit="fill"
              transition={0}
              accessible={false}
              style={{ position: 'absolute', width: fw * HEROI_FOLHA.colunas * kh, height: fh * 4 * kh, left: -coluna * fw * kh, top: -linhaFolha * fh * kh }}
            />
          </Animated.View>

          {/* Balões das tarefas de hoje (sempre por cima): a de agora, a próxima (depois) e ✓ nas feitas */}
          {habitos.map((id, i) => {
            const o = OBJETOS_ISO.find((x) => x.tarefa === id);
            if (!o || i > atual + 1) return null;
            if (i === atual) return <BalaoTarefa key={id} obj={o} k={k} habito={id} reduzido={reduzido} />;
            const p = posBalao(o, k, i < atual ? 24 : 30);
            if (i < atual) return <Visto key={id} x={p.x} y={p.y + 10} />;
            const icone = ICONE_TAREFA[id];
            return (
              <View key={id} pointerEvents="none" style={[styles.balaoPequeno, { left: p.x - 15, top: p.y, zIndex: 290 }]}>
                {icone ? <Sprite id={icone} tam={22} /> : <Reticencias tam={22} />}
              </View>
            );
          })}

          {balao ? (
            <Animated.View
              key={balao.chave}
              entering={reduzido ? undefined : FadeIn.duration(180)}
              pointerEvents="none"
              style={[styles.balaoNome, posBalaoNome(balao.obj, k, largura, topoHeroi(posRef.current, k * ESCALA_HEROI, k))]}>
              <Text style={styles.balaoNomeTxt} numberOfLines={2}>
                {balao.texto}
              </Text>
            </Animated.View>
          ) : null}
        </View>
      </GestureDetector>
    );
  },
);

/** Onde fica o balão de um objeto: em cima do desenho dele (px da tela). */
function posBalao(o: ObjetoIso, k: number, alturaBalao: number) {
  const [x, y, l] = o.toque;
  return { x: (x + l / 2) * k, y: Math.max(2, y * k - alturaBalao - 4) };
}
/** O balão do nome fica acima do móvel e do herói (o que estiver mais alto), para não cobrir nenhum dos dois. */
function posBalaoNome(o: ObjetoIso, k: number, largura: number, topoDoHeroi: number) {
  const p = posBalao(o, k, 34);
  return { left: Math.min(Math.max(4, p.x - 70), largura - 144), top: Math.max(2, Math.min(p.y, topoDoHeroi - 40)) };
}
function topoHeroi(pos: Ponto, kh: number, k: number) {
  const [, y] = paraTela(pos.x + 0.5, pos.z + 0.5, CHAO);
  return y * k - HEROI_FOLHA.ancora[1] * kh + 12 * kh;
}

/** Balão da tarefa de agora: desenho da tarefa, flutuando de leve em cima do móvel. */
function BalaoTarefa({ obj, k, habito, reduzido }: { obj: ObjetoIso; k: number; habito: HabitoId; reduzido: boolean }) {
  const p = posBalao(obj, k, 46);
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduzido) {
      y.value = 0;
      return;
    }
    y.value = withRepeat(withSequence(withTiming(-4, { duration: 700, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: 700, easing: Easing.inOut(Easing.quad) })), -1);
    return () => cancelAnimation(y);
  }, [reduzido, y]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const icone = ICONE_TAREFA[habito];
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: p.x - 23, top: p.y, zIndex: 300, alignItems: 'center' }, estilo]}>
      <View style={styles.balaoTarefa}>{icone ? <Sprite id={icone} tam={32} /> : <Reticencias tam={30} />}</View>
      <View style={styles.balaoBico} />
    </Animated.View>
  );
}

/** Anel dourado no chão, "respirando" (mesmo significado da dica dos jogos: é aqui). */
function AnelChao({ centro, k, largura, reduzido }: { centro: [number, number]; k: number; largura: number; reduzido: boolean }) {
  const s = useSharedValue(1);
  useEffect(() => {
    if (reduzido) {
      s.value = 1;
      return;
    }
    const meio = FISICA.dicaCicloMs / 2;
    s.value = withRepeat(withSequence(withTiming(1.14, { duration: meio }), withTiming(1, { duration: meio })), -1);
    return () => cancelAnimation(s);
  }, [reduzido, s]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scaleX: s.value }, { scaleY: s.value }] }));
  const l = largura * 0.9;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.abs,
        { left: centro[0] * k - l / 2, top: centro[1] * k - l / 4, width: l, height: l / 2, borderRadius: l, borderWidth: 3, borderColor: cores.ouro, backgroundColor: arte.brilhoOuro, zIndex: 3 },
        estilo,
      ]}
    />
  );
}

function Pontinho({ x, y, atraso, reduzido }: { x: number; y: number; atraso: number; reduzido: boolean }) {
  const o = useSharedValue(reduzido ? 1 : 0);
  useEffect(() => {
    if (reduzido) return;
    const id = setTimeout(() => {
      o.value = withRepeat(withSequence(withTiming(1, { duration: 500 }), withTiming(0.45, { duration: 700 })), -1, true);
    }, atraso);
    return () => {
      clearTimeout(id);
      cancelAnimation(o);
    };
  }, [atraso, reduzido, o]);
  const estilo = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View pointerEvents="none" style={[styles.pontinho, { left: x - 6, top: y - 3.5 }, estilo]} />;
}

function Reticencias({ tam }: { tam: number }) {
  return (
    <View style={{ width: tam, height: tam * 0.7, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tam * 0.08 }}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ width: tam * 0.16, height: tam * 0.16, borderRadius: tam, backgroundColor: arte.contorno }} />
      ))}
    </View>
  );
}

function Visto({ x, y }: { x: number; y: number }) {
  return (
    <View pointerEvents="none" style={[styles.visto, { left: x - 11, top: y, zIndex: 290 }]}>
      <Text style={styles.vistoTxt}>✓</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
  pontinho: { position: 'absolute', width: 12, height: 7, borderRadius: 6, backgroundColor: cores.ouroClaro, borderWidth: 1.5, borderColor: arte.contorno, zIndex: 4 },
  balaoTarefa: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: arte.louca,
    borderWidth: 3,
    borderColor: cores.ouro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balaoBico: { width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 8, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: cores.ouro },
  balaoPequeno: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: arte.louca,
    borderWidth: 2,
    borderColor: arte.contorno,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.8,
  },
  balaoNome: {
    position: 'absolute',
    width: 140,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: arte.louca,
    borderWidth: 3,
    borderColor: arte.contorno,
    borderRadius: 10,
    alignItems: 'center',
    zIndex: 400,
  },
  balaoNomeTxt: { fontFamily: fontes.pixel, fontSize: 16, color: cores.texto, textAlign: 'center' },
  visto: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: arte.ok, borderWidth: 2, borderColor: arte.contorno, alignItems: 'center', justifyContent: 'center' },
  vistoTxt: { fontFamily: fontes.textoForte, fontSize: 13, lineHeight: 16, color: arte.louca },
});
