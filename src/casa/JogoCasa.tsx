import { Image } from 'expo-image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { BotaoPixel } from '@/components/licao';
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

// ---------------------------------------------------------------- ajustes do jogo (com o porquê)
/** Velocidade do herói, em quadradinhos por segundo (calmo, sem demorar). */
const VELOCIDADE = 3.2;
/** Quadros: caminhada (8 = 2 passos), parado "respirando" (4), comemoração e aceno (6 cada). */
const QUADRO_ANDAR_MS = 85;
const QUADRO_PARADO_MS = 260;
const QUADRO_FESTA_MS = 95;
/** Sem andar até a missão por esse tempo, aparece o caminho pontilhado (dica). */
const DICA_CAMINHO_MS = 6000;
const BALAO_MS = 2600;
/** Herói um pouco maior que a escala da casa, para a criança enxergar bem. */
const ESCALA_HEROI = 1.25;
const CHAO = 0.03;
/** Altura do painel de missão (a câmera centraliza o herói na parte visível acima dele). */
const PAINEL = 170;
/** Duração da abertura do jogo (visão da casa inteira + missões do dia, depois a câmera chega no herói). */
const ABERTURA_CARTAO_MS = 2300;
const ABERTURA_ZOOM_MS = 1400;
/** Altura do cartão das missões na abertura (a ilha fica acima dele). */
const CARTAO_ABERTURA = 270;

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
type Modo = 'parado' | 'andar' | 'festa' | 'acenar';
type Efeito = { id: number; x: number; y: number };

const LINHA_DIR: Record<Direcao, number> = { dir: 0, baixo: 1, esq: 2, cima: 3 };
const centroObj = (o: ObjetoIso) => ({ x: (o.pe[0] + o.pe[2] + 1) / 2 - 0.5, z: (o.pe[1] + o.pe[3] + 1) / 2 - 0.5 });

/** Posição do herói (e da abertura) entre idas e voltas da tela da tarefa. Vale enquanto o app está aberto. */
let posicaoGuardada: Ponto | null = null;
let aberturaVista: string | null = null;

/** Câmera: deslocamento e zoom do mundo para o herói (ou a casa inteira, na abertura). Roda nos dois lados (JS e animação). */
function camera(
  hx: number,
  hz: number,
  panX: number,
  panY: number,
  intro: number,
  vpW: number,
  vpH: number,
  k: number,
  boia = 0,
) {
  'worklet';
  const mundoW = CASA_TAM[0] * k;
  const mundoH = CASA_TAM[1] * k;
  const altoUtil = vpH - PAINEL;
  // modo jogo: herói no centro da parte visível, sem sair da cena
  const px = (PROJ.origem[0] + hx * PROJ.X[0] + CHAO * PROJ.Y[0] + hz * PROJ.Z[0]) * k;
  const py = (PROJ.origem[1] + hx * PROJ.X[1] + CHAO * PROJ.Y[1] + hz * PROJ.Z[1]) * k - 30;
  let tx = vpW / 2 - px + panX;
  let ty = altoUtil * 0.55 - py + panY;
  tx = mundoW <= vpW ? (vpW - mundoW) / 2 : Math.min(0, Math.max(vpW - mundoW, tx));
  ty = mundoH <= altoUtil ? (altoUtil - mundoH) / 2 : Math.min(40, Math.max(altoUtil - mundoH, ty));
  // visão geral (abertura): a casa inteira cabendo acima do cartão das missões, flutuando de leve
  const altoAbertura = vpH - CARTAO_ABERTURA;
  const zf = Math.min((vpW - 12) / mundoW, (altoAbertura - 20) / mundoH);
  const txf = (vpW - mundoW * zf) / 2;
  const tyf = (altoAbertura - mundoH * zf) / 2 + 6 + boia * 6 * (1 - intro);
  const e = intro < 0.5 ? 2 * intro * intro : 1 - Math.pow(-2 * intro + 2, 2) / 2; // suave nas pontas
  return { tx: txf + (tx - txf) * e, ty: tyf + (ty - tyf) * e, z: zf + (1 - zf) * e };
}

/**
 * A casa como um jogo: maquete isométrica em 3D renderizado, numa ilha com quintal, vista de perto, com a câmera seguindo o herói.
 * - Tocar no chão ou num móvel: o herói anda até lá (desviando de tudo). Arrastar: olhar em volta.
 * - Missão de agora: balão dourado em cima do móvel, anel no chão e seta na borda quando está fora da tela.
 * - Chegando na missão: estrelas, o herói pula e a tarefa abre. Outros móveis: o móvel quica e o app fala o nome.
 * - Abertura (início da lição): a casa inteira e as missões do dia, depois a câmera chega no herói, que acena.
 * Com "reduzir movimento": sem caminhada (o herói aparece no destino), sem zoom, nada pulsa.
 */
export function JogoCasa({
  habitos,
  atual,
  aoChegarNaTarefa,
  aoTerminar,
}: {
  habitos: HabitoId[];
  atual: number;
  aoChegarNaTarefa: (id: HabitoId) => void;
  aoTerminar: () => void;
}) {
  const reduzido = useMovimentoReduzido();
  const falar = useNarracao();
  const [vp, setVp] = useState<{ w: number; h: number } | null>(null);
  const k = vp ? Math.min(Math.max(vp.w / 8, 46), 66) / (2 * PROJ.X[0]) : 0.35; // largura de um quadradinho: ~50 pt
  const mundoW = CASA_TAM[0] * k;
  const mundoH = CASA_TAM[1] * k;

  const terminou = atual >= habitos.length;
  const idAtual: HabitoId | null = terminou ? null : habitos[atual];
  const habitoAtual = idAtual ? HABITOS.find((h) => h.id === idAtual) : undefined;
  const objAtual = idAtual ? OBJETOS_ISO.find((o) => o.tarefa === idAtual) : undefined;

  // ---------- abertura
  const chaveLicao = habitos.join(',');
  const [abertura, setAbertura] = useState(() => atual === 0 && aberturaVista !== chaveLicao);
  const intro = useSharedValue(abertura ? 0 : 1);
  const boia = useSharedValue(0); // a ilha flutuando na abertura

  // ---------- herói
  const inicio = atual === 0 ? INICIO : (posicaoGuardada ?? INICIO);
  const hx = useSharedValue(inicio.x + 0.5);
  const hz = useSharedValue(inicio.z + 0.5);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);
  const posRef = useRef<Ponto>(inicio);
  const [tile, setTile] = useState<Ponto>(inicio);
  const caminhadaRef = useRef(0);
  const trechoRef = useRef<Trecho | null>(null);
  const timersTile = useRef<ReturnType<typeof setTimeout>[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [modo, setModo] = useState<Modo>(abertura ? 'acenar' : 'parado');
  const [dir, setDir] = useState<Direcao>('baixo');
  const [quadro, setQuadro] = useState(0);
  const [balao, setBalao] = useState<{ texto: string; obj: ObjetoIso; chave: number } | null>(null);
  const [parado, setParado] = useState(false);
  const [pulo, setPulo] = useState<{ id: string; chave: number } | null>(null);
  const [marcas, setMarcas] = useState<Efeito[]>([]);
  const [poeira, setPoeira] = useState<Efeito[]>([]);
  const [festa, setFesta] = useState<Efeito | null>(null);
  const navegandoRef = useRef(false);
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

  // Quadros da folha do herói, conforme o modo.
  useEffect(() => {
    const anim = modo === 'andar' ? HEROI_FOLHA.andar : modo === 'festa' ? HEROI_FOLHA.comemorar : modo === 'acenar' ? HEROI_FOLHA.acenar : HEROI_FOLHA.parado;
    const n = anim[2];
    if (reduzido) {
      setQuadro(modo === 'festa' || modo === 'acenar' ? 2 : 0);
      return;
    }
    let i = 0;
    setQuadro(0);
    const vezes = modo === 'festa' || modo === 'acenar' ? n * 2 : Infinity;
    const ms = modo === 'andar' ? QUADRO_ANDAR_MS : modo === 'parado' ? QUADRO_PARADO_MS : QUADRO_FESTA_MS;
    const id = setInterval(() => {
      i += 1;
      if (i >= vezes) {
        clearInterval(id);
        if (modo === 'acenar') setModo('parado');
        return;
      }
      setQuadro(i % n);
    }, ms);
    return () => clearInterval(id);
  }, [modo, reduzido]);

  // Poeirinha dos passos enquanto anda.
  useEffect(() => {
    if (modo !== 'andar' || reduzido) return;
    const id = setInterval(() => {
      const [x, y] = paraTela(hx.value, hz.value, CHAO);
      const e = { id: Date.now() + Math.random(), x: x * k, y: y * k };
      setPoeira((l) => [...l.slice(-3), e]);
    }, 340);
    return () => clearInterval(id);
  }, [modo, reduzido, k, hx, hz]);

  // Abertura: cartão das missões, depois a câmera chega no herói.
  useEffect(() => {
    if (!abertura || !vp) return;
    aberturaVista = chaveLicao;
    falar(`Hoje você tem ${habitos.length} missões em casa. Vamos lá!`);
    if (reduzido) return; // sem zoom: fica no cartão até tocar em "Começar"
    boia.value = withRepeat(withSequence(withTiming(-1, { duration: 1100, easing: Easing.inOut(Easing.sin) }), withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) })), -1, true);
    intro.value = withDelay(ABERTURA_CARTAO_MS, withTiming(1, { duration: ABERTURA_ZOOM_MS, easing: Easing.linear }));
    depois(ABERTURA_CARTAO_MS + ABERTURA_ZOOM_MS, () => terminarAbertura());
  }, [abertura, vp]); // eslint-disable-line react-hooks/exhaustive-deps

  const terminarAbertura = useCallback(() => {
    cancelAnimation(intro);
    cancelAnimation(boia);
    boia.value = withTiming(0, { duration: 300 });
    intro.value = reduzido ? 1 : withTiming(1, { duration: 300 });
    setAbertura(false);
    setModo('acenar');
    setDir('baixo');
  }, [intro, boia, reduzido]);

  // Nova missão (voltou da tarefa): fala o que é agora e zera a dica.
  useEffect(() => {
    if (abertura) return;
    navegandoRef.current = false;
    setModo((m) => (m === 'acenar' ? m : 'parado'));
    setParado(false);
    setFesta(null);
    if (habitoAtual) falar(`Agora: ${habitoAtual.nome}. ${habitoAtual.dica}.`);
    else falar('Casa completa! Agora vamos para os jogos.');
  }, [idAtual, abertura]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setParado(false);
    if (modo !== 'parado' || !objAtual || abertura) return;
    const id = setTimeout(() => setParado(true), DICA_CAMINHO_MS);
    return () => clearTimeout(id);
  }, [modo, objAtual, idAtual, abertura]);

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
      setPulo({ id: o.id, chave: Date.now() });
      const indice = o.tarefa ? habitos.indexOf(o.tarefa as HabitoId) : -1;
      const h = indice >= 0 ? HABITOS.find((x) => x.id === o.tarefa) : undefined;
      if (h && o.tarefa === idAtual) {
        if (navegandoRef.current) return;
        navegandoRef.current = true;
        setModo('festa');
        setDir('baixo');
        const [x, y] = paraTela(pos.x + 0.5, pos.z + 0.5, CHAO);
        setFesta({ id: Date.now(), x: x * k, y: y * k });
        falar(`Muito bem! ${h.nome}.`);
        depois(reduzido ? 500 : QUADRO_FESTA_MS * 12 + 200, () => aoChegarNaTarefa(h.id));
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
    [habitos, atual, idAtual, falar, reduzido, aoChegarNaTarefa, k],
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
      if (navegandoRef.current || abertura) return;
      const id = ++caminhadaRef.current;
      setBalao(null);
      timersTile.current.forEach(clearTimeout);
      panX.value = withTiming(0, { duration: 450 });
      panY.value = withTiming(0, { duration: 450 });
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
    [reduzido, hx, hz, panX, panY, executar, chegou, abertura],
  );

  const irAteMissao = useCallback(() => {
    if (objAtual) irPara({ tipo: 'objeto', obj: objAtual }, objAtual.chegada);
  }, [objAtual, irPara]);

  // ---------- toque e arrasto
  const tocar = useCallback(
    (sx: number, sy: number) => {
      if (!vp) return;
      if (abertura) {
        terminarAbertura();
        return;
      }
      const c = camera(hx.value, hz.value, panX.value, panY.value, intro.value, vp.w, vp.h, k, boia.value);
      const wx = (sx - c.tx) / c.z;
      const wy = (sy - c.ty) / c.z;
      // o balão da missão de agora também leva até ela
      if (objAtual) {
        const b = posBalao(objAtual, k);
        if (Math.abs(wx - b.x) < 30 && wy > b.y - 8 && wy < b.y + 56) {
          irAteMissao();
          return;
        }
      }
      const px = wx / k;
      const py = wy / k;
      const o = objetoNoPonto(px, py);
      const marca = (x: number, y: number) => setMarcas((l) => [...l.slice(-2), { id: Date.now(), x, y }]);
      if (o) {
        const [mx, my] = paraTela(o.chegada.x + 0.5, o.chegada.z + 0.5, CHAO);
        marca(mx * k, my * k);
        setPulo({ id: o.id, chave: Date.now() });
        irPara({ tipo: 'objeto', obj: o }, o.chegada);
        return;
      }
      const chao = andavelMaisPerto(doChao(px, py));
      if (chao) {
        const [mx, my] = paraTela(chao.x + 0.5, chao.z + 0.5, CHAO);
        marca(mx * k, my * k);
        irPara({ tipo: 'chao' }, chao);
      }
    },
    [vp, abertura, terminarAbertura, hx, hz, panX, panY, intro, k, objAtual, irAteMissao, irPara],
  );

  const inicioPan = useRef({ x: 0, y: 0 });
  const gestos = useMemo(() => {
    const toque = Gesture.Tap()
      .maxDuration(600)
      .maxDistance(12)
      .runOnJS(true)
      .onEnd((e, ok) => {
        if (ok) tocar(e.x, e.y);
      });
    // Arrastar para olhar em volta (sem deixar a câmera sair da cena).
    const arrasto = Gesture.Pan()
      .minDistance(10)
      .runOnJS(true)
      .onStart(() => {
        cancelAnimation(panX);
        cancelAnimation(panY);
        inicioPan.current = { x: panX.value, y: panY.value };
      })
      .onUpdate((e) => {
        if (!vp || intro.value < 1) return;
        const base = camera(hx.value, hz.value, 0, 0, 1, vp.w, vp.h, k);
        const mw = CASA_TAM[0] * k;
        const mh = CASA_TAM[1] * k;
        const nx = inicioPan.current.x + e.translationX;
        const ny = inicioPan.current.y + e.translationY;
        panX.value = Math.min(-base.tx, Math.max(vp.w - mw - base.tx, nx));
        panY.value = Math.min(40 - base.ty, Math.max(vp.h - PAINEL - mh - base.ty, ny));
      });
    return Gesture.Exclusive(arrasto, toque);
  }, [tocar, vp, k, hx, hz, panX, panY, intro]);

  // ---------- desenho
  const estiloMundo = useAnimatedStyle(() => {
    if (!vp) return {};
    const c = camera(hx.value, hz.value, panX.value, panY.value, intro.value, vp.w, vp.h, k, boia.value);
    return { transform: [{ translateX: c.tx }, { translateY: c.ty }, { scale: c.z }] };
  });
  const [fw, fh] = HEROI_FOLHA.quadro;
  const kh = k * ESCALA_HEROI;
  const estiloHeroi = useAnimatedStyle(() => {
    const x = PROJ.origem[0] + hx.value * PROJ.X[0] + CHAO * PROJ.Y[0] + hz.value * PROJ.Z[0];
    const y = PROJ.origem[1] + hx.value * PROJ.X[1] + CHAO * PROJ.Y[1] + hz.value * PROJ.Z[1];
    return { transform: [{ translateX: x * k - HEROI_FOLHA.ancora[0] * kh }, { translateY: y * k - HEROI_FOLHA.ancora[1] * kh }] };
  });
  const anim = modo === 'andar' ? HEROI_FOLHA.andar : modo === 'festa' ? HEROI_FOLHA.comemorar : modo === 'acenar' ? HEROI_FOLHA.acenar : HEROI_FOLHA.parado;
  const linhaFolha = LINHA_DIR[dir] * 2 + anim[0];
  const colunaFolha = anim[1] + Math.min(quadro, anim[2] - 1);

  const pontinhos = useMemo(() => {
    if (!parado || !objAtual || modo !== 'parado') return [];
    return caminho(posRef.current, objAtual.chegada) ?? [];
  }, [parado, objAtual, modo]);

  const comodo = comodoDe(posRef.current);
  const tileW = 2 * PROJ.X[0] * k;

  const aoMedir = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (!vp || Math.abs(vp.w - width) > 1 || Math.abs(vp.h - height) > 1) setVp({ w: width, h: height });
  };

  return (
    <View style={styles.raiz} onLayout={aoMedir}>
      <Ceu />
      <Nuvens reduzido={reduzido} largura={vp?.w ?? 400} />
      {vp ? (
        <GestureDetector gesture={gestos}>
          <View
            style={StyleSheet.absoluteFill}
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Casa. O herói está ${comodo === 'Quintal' ? 'no quintal' : `${comodo === 'Sala' || comodo === 'Cozinha' ? 'na' : 'no'} ${comodo.toLowerCase()}`}.${habitoAtual && objAtual ? ` Missão de agora: ${habitoAtual.nome}. Vá até: ${objAtual.nome.toLowerCase()}.` : ''}`}
            accessibilityHint="Toque na casa para o herói andar e arraste para olhar em volta. Ou use o botão Ir até lá.">
            {/* pointerEvents none: o toque e o arrasto ficam com a camada do gesto (na web, a imagem tentaria ser arrastada) */}
            <Animated.View pointerEvents="none" style={[styles.mundo, { width: mundoW, height: mundoH }, estiloMundo]}>
              <Image source={IMG_FUNDO} style={[StyleSheet.absoluteFill, { zIndex: 0 }]} contentFit="fill" transition={0} accessible={false} />

              {objAtual && !abertura ? (
                <AnelChao centro={paraTela(objAtual.chegada.x + 0.5, objAtual.chegada.z + 0.5, CHAO)} k={k} largura={tileW} reduzido={reduzido} />
              ) : null}
              {pontinhos.slice(0, -1).map((p, i) => {
                const [x, y] = paraTela(p.x + 0.5, p.z + 0.5, CHAO);
                return <Pontinho key={`${p.x}-${p.z}`} x={x * k} y={y * k} atraso={i * 50} reduzido={reduzido} />;
              })}
              {marcas.map((m) => (
                <MarcaToque key={m.id} x={m.x} y={m.y} largura={tileW} reduzido={reduzido} aoAcabar={() => setMarcas((l) => l.filter((x) => x.id !== m.id))} />
              ))}
              {poeira.map((p) => (
                <Poeira key={p.id} x={p.x} y={p.y} aoAcabar={() => setPoeira((l) => l.filter((x) => x.id !== p.id))} />
              ))}

              {CAMADAS.map((c) => (
                <Camada
                  key={c.id}
                  fonte={c.fonte}
                  img={c.img}
                  k={k}
                  z={10 + c.ordem + (naFrenteDoHeroi(c.caixa, tile) ? 200 : 0)}
                  pulo={pulo && pulo.id === c.id ? pulo.chave : 0}
                  reduzido={reduzido}
                />
              ))}

              <Animated.View pointerEvents="none" style={[styles.abs, { width: fw * kh, height: fh * kh, overflow: 'hidden', zIndex: 150 }, estiloHeroi]}>
                <Image
                  source={HEROI_FOLHA.fonte}
                  contentFit="fill"
                  transition={0}
                  accessible={false}
                  style={{
                    position: 'absolute',
                    width: fw * HEROI_FOLHA.colunas * kh,
                    height: fh * 8 * kh,
                    left: -colunaFolha * fw * kh,
                    top: -linhaFolha * fh * kh,
                  }}
                />
              </Animated.View>

              {festa ? <Estrelas x={festa.x} y={festa.y} reduzido={reduzido} /> : null}
              <SonoGato k={k} reduzido={reduzido} />

              {!abertura
                ? habitos.map((id, i) => {
                    const o = OBJETOS_ISO.find((x) => x.tarefa === id);
                    if (!o || i > atual + 1) return null;
                    if (i === atual) return <BalaoMissao key={id} obj={o} k={k} habito={id} reduzido={reduzido} />;
                    const p = posBalao(o, k);
                    if (i < atual) return <Visto key={id} x={p.x} y={p.y + 22} />;
                    const icone = ICONE_TAREFA[id];
                    return (
                      <View key={id} pointerEvents="none" style={[styles.balaoPequeno, { left: p.x - 15, top: p.y + 16, zIndex: 290 }]}>
                        {icone ? <Sprite id={icone} tam={22} /> : <Reticencias tam={22} />}
                      </View>
                    );
                  })
                : null}

              {balao ? (
                <Animated.View
                  key={balao.chave}
                  entering={reduzido ? undefined : ZoomIn.springify().damping(14)}
                  pointerEvents="none"
                  style={[styles.balaoNome, posBalaoNome(balao.obj, k, mundoW, topoHeroi(posRef.current, kh, k))]}>
                  <Text style={styles.balaoNomeTxt} numberOfLines={2}>
                    {balao.texto}
                  </Text>
                </Animated.View>
              ) : null}
            </Animated.View>
          </View>
        </GestureDetector>
      ) : null}

      {/* HUD */}
      {vp && !abertura ? (
        <>
          <Missoes habitos={habitos} atual={atual} />
          {objAtual ? <SetaMissao obj={objAtual} vp={vp} k={k} hx={hx} hz={hz} panX={panX} panY={panY} intro={intro} /> : null}
          <Animated.View entering={reduzido ? undefined : FadeInDown.duration(400)} style={styles.painel}>
            {habitoAtual ? (
              <>
                <View style={styles.painelTopo}>
                  <View style={styles.painelIcone}>{ICONE_TAREFA[habitoAtual.id] ? <Sprite id={ICONE_TAREFA[habitoAtual.id]!} tam={34} /> : <Reticencias tam={30} />}</View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.painelSobre}>{`MISSÃO ${atual + 1} DE ${habitos.length}`}</Text>
                    <Text style={styles.painelNome} numberOfLines={1}>
                      {habitoAtual.nome}
                    </Text>
                    <Text style={styles.painelDica} numberOfLines={2}>{`${habitoAtual.dica}.`}</Text>
                  </View>
                </View>
                <BotaoPixel titulo="Ir até lá" onPress={irAteMissao} />
              </>
            ) : (
              <>
                <Text style={[styles.painelNome, { textAlign: 'center' }]}>Casa completa!</Text>
                <BotaoPixel titulo="Ir para os jogos" cor={cores.primaria} tinta="#FFFFFF" onPress={aoTerminar} />
              </>
            )}
          </Animated.View>
        </>
      ) : null}

      {vp && abertura ? <CartaoAbertura habitos={habitos} reduzido={reduzido} aoComecar={terminarAbertura} /> : null}
    </View>
  );
}

// ---------------------------------------------------------------- posições
function posBalao(o: ObjetoIso, k: number) {
  const [x, y, l] = o.toque;
  return { x: (x + l / 2) * k, y: Math.max(2, y * k - 50) };
}
function posBalaoNome(o: ObjetoIso, k: number, largura: number, topoDoHeroi: number) {
  const p = posBalao(o, k);
  return { left: Math.min(Math.max(4, p.x - 70), largura - 144), top: Math.max(2, Math.min(p.y + 10, topoDoHeroi - 40)) };
}
function topoHeroi(pos: Ponto, kh: number, k: number) {
  const [, y] = paraTela(pos.x + 0.5, pos.z + 0.5, CHAO);
  return y * k - HEROI_FOLHA.ancora[1] * kh + 14 * kh;
}

// ---------------------------------------------------------------- peças do cenário
function Ceu() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 10">
      <Defs>
        <LinearGradient id="ceuJogo" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={arte.ceuAlto} />
          <Stop offset="1" stopColor={arte.ceuBaixo} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="10" height="10" fill="url(#ceuJogo)" />
    </Svg>
  );
}

/** Nuvens passando devagar no céu (paradas com "reduzir movimento"). */
function Nuvens({ reduzido, largura }: { reduzido: boolean; largura: number }) {
  return (
    <>
      {[
        { y: 30, tam: 1, dur: 52000, atraso: 0 },
        { y: 110, tam: 0.7, dur: 68000, atraso: 0.45 },
        { y: 70, tam: 0.85, dur: 60000, atraso: 0.8 },
      ].map((n, i) => (
        <Nuvem key={i} {...n} reduzido={reduzido} largura={largura} />
      ))}
    </>
  );
}
function Nuvem({ y, tam, dur, atraso, reduzido, largura }: { y: number; tam: number; dur: number; atraso: number; reduzido: boolean; largura: number }) {
  const t = useSharedValue(atraso);
  useEffect(() => {
    if (reduzido) return;
    t.value = atraso;
    t.value = withSequence(
      withTiming(1, { duration: dur * (1 - atraso), easing: Easing.linear }),
      withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: dur, easing: Easing.linear })), -1),
    );
    return () => cancelAnimation(t);
  }, [reduzido, t, dur, atraso]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: -140 + t.value * (largura + 280) }] }));
  const w = 110 * tam;
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { top: y, width: w, height: w * 0.45 }, estilo]}>
      <View style={[styles.nuvem, { left: 0, top: w * 0.18, width: w * 0.5, height: w * 0.27, borderRadius: w }]} />
      <View style={[styles.nuvem, { left: w * 0.22, top: 0, width: w * 0.42, height: w * 0.4, borderRadius: w }]} />
      <View style={[styles.nuvem, { left: w * 0.48, top: w * 0.1, width: w * 0.48, height: w * 0.33, borderRadius: w }]} />
    </Animated.View>
  );
}

/** Uma camada (móvel ou parede baixa). Quando tocada, "quica" de leve. */
function Camada({
  fonte,
  img,
  k,
  z,
  pulo,
  reduzido,
}: {
  fonte: number;
  img: readonly [number, number, number, number];
  k: number;
  z: number;
  pulo: number;
  reduzido: boolean;
}) {
  const s = useSharedValue(1);
  useEffect(() => {
    if (!pulo || reduzido) return;
    s.value = withSequence(withTiming(1.07, { duration: 110, easing: Easing.out(Easing.quad) }), withSpring(1, { damping: 7, stiffness: 260 }));
  }, [pulo, reduzido, s]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scaleY: s.value }, { scaleX: 2 - s.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: img[0] * k, top: img[1] * k, width: img[2] * k, height: img[3] * k, zIndex: z, transformOrigin: 'center bottom' }, estilo]}>
      <Image source={fonte} style={{ width: img[2] * k, height: img[3] * k }} contentFit="fill" transition={0} accessible={false} />
    </Animated.View>
  );
}

/** Balão dourado da missão de agora, flutuando em cima do móvel, com brilho. */
function BalaoMissao({ obj, k, habito, reduzido }: { obj: ObjetoIso; k: number; habito: HabitoId; reduzido: boolean }) {
  const p = posBalao(obj, k);
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduzido) return;
    y.value = withRepeat(withSequence(withTiming(-5, { duration: 750, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: 750, easing: Easing.inOut(Easing.quad) })), -1);
    return () => cancelAnimation(y);
  }, [reduzido, y]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const icone = ICONE_TAREFA[habito];
  return (
    <Animated.View
      entering={reduzido ? undefined : ZoomIn.springify().damping(12)}
      pointerEvents="none"
      style={[styles.abs, { left: p.x - 27, top: p.y, zIndex: 300, alignItems: 'center' }]}>
      <Animated.View style={[{ alignItems: 'center' }, estilo]}>
        <View style={styles.balaoMissao}>{icone ? <Sprite id={icone} tam={36} /> : <Reticencias tam={32} />}</View>
        <View style={styles.balaoBico} />
      </Animated.View>
    </Animated.View>
  );
}

function AnelChao({ centro, k, largura, reduzido }: { centro: [number, number]; k: number; largura: number; reduzido: boolean }) {
  const s = useSharedValue(1);
  useEffect(() => {
    if (reduzido) return;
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

/** Marca do toque no chão: um anel que abre e some. */
function MarcaToque({ x, y, largura, reduzido, aoAcabar }: { x: number; y: number; largura: number; reduzido: boolean; aoAcabar: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: reduzido ? 10 : 480, easing: Easing.out(Easing.quad) });
    const id = setTimeout(aoAcabar, reduzido ? 300 : 500);
    return () => clearTimeout(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const estilo = useAnimatedStyle(() => ({ opacity: reduzido ? 0.8 : 1 - t.value, transform: [{ scale: 0.45 + 0.7 * t.value }] }));
  const l = largura * 0.8;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.abs, { left: x - l / 2, top: y - l / 4, width: l, height: l / 2, borderRadius: l, borderWidth: 2.5, borderColor: arte.louca, zIndex: 4 }, estilo]}
    />
  );
}

/** Poeirinha que sobe dos pés do herói enquanto ele anda. */
function Poeira({ x, y, aoAcabar }: { x: number; y: number; aoAcabar: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.quad) });
    const id = setTimeout(aoAcabar, 560);
    return () => clearTimeout(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const estilo = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - t.value), transform: [{ translateY: -8 * t.value }, { scale: 0.6 + 0.8 * t.value }] }));
  return <Animated.View pointerEvents="none" style={[styles.poeira, { left: x - 7, top: y - 5 }, estilo]} />;
}

/** Estrelas saindo do herói quando ele chega na missão. */
function Estrelas({ x, y, reduzido }: { x: number; y: number; reduzido: boolean }) {
  if (reduzido) return null;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <EstrelaFesta key={i} x={x} y={y - 40} ang={(i / 9) * Math.PI * 2} />
      ))}
    </>
  );
}
const ESTRELA = require('../../assets/3d/estrela_feita.webp');
function EstrelaFesta({ x, y, ang }: { x: number; y: number; ang: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [t]);
  const estilo = useAnimatedStyle(() => ({
    opacity: t.value < 0.7 ? 1 : (1 - t.value) / 0.3,
    transform: [{ translateX: Math.cos(ang) * 60 * t.value }, { translateY: Math.sin(ang) * 46 * t.value - 18 * t.value }, { rotate: `${t.value * 200}deg` }, { scale: 0.4 + 0.8 * Math.sin(t.value * Math.PI) }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: x - 9, top: y - 9, width: 18, height: 18, zIndex: 320 }, estilo]}>
      <Image source={ESTRELA} style={{ width: 18, height: 18 }} contentFit="contain" transition={0} accessible={false} />
    </Animated.View>
  );
}

/** "Zzz" subindo do gato dormindo no sofá. */
function SonoGato({ k, reduzido }: { k: number; reduzido: boolean }) {
  const gato = OBJETOS_ISO.find((o) => o.id === 'gato');
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduzido) return;
    t.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.linear }), -1);
    return () => cancelAnimation(t);
  }, [reduzido, t]);
  const estilo = useAnimatedStyle(() => ({ opacity: reduzido ? 0.9 : Math.sin(t.value * Math.PI), transform: [{ translateY: -14 * t.value }, { translateX: 6 * t.value }] }));
  if (!gato) return null;
  const [x, y, l] = gato.toque;
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: (x + l * 0.7) * k, top: y * k - 16, zIndex: 280 }, estilo]}>
      <Text style={styles.zzz}>z</Text>
    </Animated.View>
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
  return <Animated.View pointerEvents="none" style={[styles.pontinho, { left: x - 7, top: y - 4 }, estilo]} />;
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
    <View pointerEvents="none" style={[styles.visto, { left: x - 12, top: y, zIndex: 290 }]}>
      <Text style={styles.vistoTxt}>✓</Text>
    </View>
  );
}

// ---------------------------------------------------------------- HUD
/** Missões do dia no topo: feitas com ✓, a de agora com destaque dourado, as próximas apagadinhas. */
function Missoes({ habitos, atual }: { habitos: HabitoId[]; atual: number }) {
  return (
    <View style={styles.missoes} accessible accessibilityLabel={`Missão ${Math.min(atual + 1, habitos.length)} de ${habitos.length}`}>
      {habitos.map((id, i) => {
        const icone = ICONE_TAREFA[id];
        const feita = i < atual;
        const agora = i === atual;
        return (
          <View key={id} style={[styles.missao, agora && styles.missaoAgora, !feita && !agora && { opacity: 0.55 }]}>
            {icone ? <Sprite id={icone} tam={agora ? 24 : 20} /> : <Reticencias tam={agora ? 22 : 18} />}
            {feita ? (
              <View style={styles.missaoVisto}>
                <Text style={styles.missaoVistoTxt}>✓</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/** Seta na borda da tela apontando para a missão, quando ela está fora de vista. */
function SetaMissao({
  obj,
  vp,
  k,
  hx,
  hz,
  panX,
  panY,
  intro,
}: {
  obj: ObjetoIso;
  vp: { w: number; h: number };
  k: number;
  hx: SharedValue<number>;
  hz: SharedValue<number>;
  panX: SharedValue<number>;
  panY: SharedValue<number>;
  intro: SharedValue<number>;
}) {
  const alvo = paraTela(obj.chegada.x + 0.5, obj.chegada.z + 0.5, 0.8);
  const estilo = useAnimatedStyle(() => {
    const c = camera(hx.value, hz.value, panX.value, panY.value, intro.value, vp.w, vp.h, k);
    const sx = c.tx + alvo[0] * k * c.z;
    const sy = c.ty + alvo[1] * k * c.z;
    const m = 34;
    const fora = sx < m || sx > vp.w - m || sy < m + 40 || sy > vp.h - PAINEL - m;
    const cx = Math.min(vp.w - m, Math.max(m, sx));
    const cy = Math.min(vp.h - PAINEL - m, Math.max(m + 40, sy));
    const ang = Math.atan2(sy - (vp.h - PAINEL) / 2, sx - vp.w / 2);
    return { opacity: withTiming(fora ? 1 : 0, { duration: 200 }), transform: [{ translateX: cx - 22 }, { translateY: cy - 22 }, { rotate: `${ang}rad` }] };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.seta, estilo]}>
      <Svg width={22} height={22} viewBox="0 0 22 22">
        <Polygon points="6,3 19,11 6,19 9,11" fill={cores.licaoBorda} />
      </Svg>
    </Animated.View>
  );
}

/** Abertura do jogo: as missões de hoje aparecendo uma a uma (sequência visual da rotina). */
function CartaoAbertura({ habitos, reduzido, aoComecar }: { habitos: HabitoId[]; reduzido: boolean; aoComecar: () => void }) {
  return (
    <Animated.View entering={reduzido ? undefined : FadeInDown.springify().damping(14)} exiting={reduzido ? undefined : FadeOut.duration(250)} style={styles.abertura}>
      <Pressable style={StyleSheet.absoluteFill} onPress={aoComecar} accessibilityRole="button" accessibilityLabel="Começar as missões" />
      <View style={styles.aberturaCartao} pointerEvents="box-none">
        <Text style={styles.aberturaSobre}>DIA DE HERÓI</Text>
        <Text style={styles.aberturaTitulo}>{`${habitos.length} missões em casa`}</Text>
        <View style={styles.aberturaIcones}>
          {habitos.map((id, i) => {
            const icone = ICONE_TAREFA[id];
            return (
              <Animated.View key={id} entering={reduzido ? undefined : ZoomIn.delay(350 + i * 140).springify().damping(10)} style={styles.aberturaIcone}>
                {icone ? <Sprite id={icone} tam={28} /> : <Reticencias tam={26} />}
                <Text style={styles.aberturaNum}>{i + 1}</Text>
              </Animated.View>
            );
          })}
        </View>
        {reduzido ? <BotaoPixel titulo="Começar" onPress={aoComecar} /> : <Text style={styles.aberturaDica}>Toque para começar</Text>}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, overflow: 'hidden' },
  abs: { position: 'absolute', left: 0, top: 0 },
  mundo: { position: 'absolute', left: 0, top: 0, transformOrigin: 'left top' },
  nuvem: { position: 'absolute', backgroundColor: arte.louca, opacity: 0.9 },
  pontinho: { position: 'absolute', width: 14, height: 8, borderRadius: 7, backgroundColor: cores.ouroClaro, borderWidth: 1.5, borderColor: arte.contorno, zIndex: 5 },
  poeira: { position: 'absolute', width: 14, height: 10, borderRadius: 7, backgroundColor: arte.louca, zIndex: 6 },
  balaoMissao: { width: 54, height: 54, borderRadius: 16, backgroundColor: arte.louca, borderWidth: 3, borderColor: cores.ouro, alignItems: 'center', justifyContent: 'center' },
  balaoBico: { width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: cores.ouro },
  balaoPequeno: { position: 'absolute', width: 30, height: 30, borderRadius: 10, backgroundColor: arte.louca, borderWidth: 2, borderColor: arte.contorno, alignItems: 'center', justifyContent: 'center', opacity: 0.85 },
  balaoNome: { position: 'absolute', width: 140, paddingVertical: 6, paddingHorizontal: 8, backgroundColor: arte.louca, borderWidth: 3, borderColor: arte.contorno, borderRadius: 12, alignItems: 'center', zIndex: 400 },
  balaoNomeTxt: { fontFamily: fontes.pixel, fontSize: 16, color: cores.texto, textAlign: 'center' },
  visto: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: arte.ok, borderWidth: 2, borderColor: arte.contorno, alignItems: 'center', justifyContent: 'center' },
  vistoTxt: { fontFamily: fontes.textoForte, fontSize: 13, lineHeight: 16, color: arte.louca },
  zzz: { fontFamily: fontes.pixel, fontSize: 14, color: cores.primariaEscura },
  missoes: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: arte.vidroEscuro,
  },
  missao: { width: 30, height: 30, borderRadius: 15, backgroundColor: arte.louca, alignItems: 'center', justifyContent: 'center' },
  missaoAgora: { width: 36, height: 36, borderRadius: 18, borderWidth: 3, borderColor: cores.ouro },
  missaoVisto: { position: 'absolute', right: -3, bottom: -3, width: 15, height: 15, borderRadius: 8, backgroundColor: arte.ok, alignItems: 'center', justifyContent: 'center' },
  missaoVistoTxt: { fontFamily: fontes.textoForte, fontSize: 9, lineHeight: 11, color: arte.louca },
  seta: { position: 'absolute', left: 0, top: 0, width: 44, height: 44, borderRadius: 22, backgroundColor: cores.ouro, borderWidth: 3, borderColor: cores.licaoBorda, alignItems: 'center', justifyContent: 'center' },
  painel: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    padding: 14,
    gap: 10,
    borderRadius: 20,
    backgroundColor: cores.licaoSuperficie,
    borderWidth: 3,
    borderColor: cores.licaoBorda,
  },
  painelTopo: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  painelIcone: { width: 54, height: 54, borderRadius: 16, backgroundColor: arte.louca, borderWidth: 3, borderColor: cores.ouro, alignItems: 'center', justifyContent: 'center' },
  painelSobre: { fontFamily: fontes.textoForte, fontSize: 11, letterSpacing: 0.8, color: cores.ouroClaro },
  painelNome: { fontFamily: fontes.pixel, fontSize: 22, color: '#FFFFFF' },
  painelDica: { fontFamily: fontes.texto, fontSize: 13, color: cores.licaoTextoSuave },
  abertura: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'flex-end', padding: 14 },
  aberturaCartao: { borderRadius: 22, padding: 18, gap: 10, alignItems: 'center', backgroundColor: cores.licaoSuperficie, borderWidth: 3, borderColor: cores.ouro },
  aberturaSobre: { fontFamily: fontes.textoForte, fontSize: 12, letterSpacing: 1, color: cores.ouroClaro },
  aberturaTitulo: { fontFamily: fontes.pixel, fontSize: 26, color: '#FFFFFF', textAlign: 'center' },
  aberturaIcones: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  aberturaIcone: { width: 44, height: 50, borderRadius: 14, backgroundColor: arte.louca, alignItems: 'center', justifyContent: 'center', paddingTop: 2 },
  aberturaNum: { fontFamily: fontes.textoForte, fontSize: 10, color: cores.textoSuave },
  aberturaDica: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.licaoTextoSuave },
});
