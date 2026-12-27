import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Pixel, type Ret } from '@/components/Pixel';
import type { Comodo, HabitoId } from '@/data/catalogo';
import { Sprite } from '@/jogos/kit';
import { arte } from '@/theme/tokens';

import { COREOGRAFIAS, PALCO_A, PALCO_L, PES_Y, posicaoFinal, type Ator, type Cena, type Desenho } from './coreografias';
import { CICLO_PASSOS, HeroiAnimado } from './HeroiAnimado';
import { HEROI_A, HEROI_L } from './heroi';

/** Altura do herói no palco (o adulto é 1,4 vez maior). */
const HEROI_ALTURA = 34;
const ADULTO = 1.4;
const TROCAS_ADULTO = { p: arte.camisaAdulto, P: arte.camisaAdultoSombra, y: arte.camisaAdulto };
/** Roupa nova do herói depois de "Vestir": a mesma camiseta verde com estrela do desenho. */
const TROCAS_ROUPA_NOVA = { p: arte.camisaAdulto, P: arte.camisaAdultoSombra };
/** Quando a camiseta chega no corpo no passo "Vestir" (espera + viagem do movimento 'guardar'). */
const VESTIU_MS = 1150;
const ANDAR_MS = 1100;

const FUNDOS: Record<Comodo, { parede: string; chao: string }> = {
  Quarto: { parede: arte.fundoQuarto, chao: arte.chaoQuarto },
  Banheiro: { parede: arte.fundoBanheiro, chao: arte.chaoBanheiro },
  Sala: { parede: arte.fundoSala, chao: arte.chaoSala },
  Cozinha: { parede: arte.fundoCozinha, chao: arte.chaoCozinha },
};

/**
 * Palco de um passo da tarefa: o herói e os objetos fazendo o gesto do passo.
 * `estatico` mostra só o quadro final (para "reduzir movimento" e para a tirinha de 3 quadros).
 */
export function CenaTarefa({
  habito,
  comodo,
  passo,
  largura,
  estatico = false,
}: {
  habito: HabitoId;
  comodo: Comodo;
  passo: number;
  largura: number;
  estatico?: boolean;
}) {
  const u = largura / PALCO_L;
  const cena = COREOGRAFIAS[habito][passo];
  const fundo = FUNDOS[comodo];
  const atras = cena.atores.filter((a) => a.atras);
  const frente = cena.atores.filter((a) => !a.atras);
  return (
    <View style={[styles.palco, { width: largura, height: PALCO_A * u, backgroundColor: fundo.parede }]}>
      <View style={[styles.chao, { top: (PES_Y - 6) * u, backgroundColor: fundo.chao }]} />
      {/* A key com o passo reinicia as animações a cada passo. */}
      {atras.map((a, i) => (
        <AtorAnimado key={`${passo}-a${i}`} ator={a} u={u} estatico={estatico} />
      ))}
      {cena.adulto ? <Adulto cena={cena} u={u} /> : null}
      <HeroiNaCena key={`h${passo}`} cena={cena} u={u} estatico={estatico} />
      {frente.map((a, i) => (
        <AtorAnimado key={`${passo}-f${i}`} ator={a} u={u} estatico={estatico} />
      ))}
    </View>
  );
}

function HeroiNaCena({ cena, u, estatico }: { cena: Cena; u: number; estatico: boolean }) {
  const escala = (HEROI_ALTURA * u) / HEROI_A;
  const l = HEROI_L * escala;
  const xFinal = cena.heroi.x ?? 50;
  const anda = cena.heroi.de !== undefined && !estatico;
  const x = useSharedValue(anda ? cena.heroi.de! : xFinal);
  const [quadro, setQuadro] = useState(0);
  const [andando, setAndando] = useState(anda);
  const roupa = cena.heroi.vestido;
  const [vestido, setVestido] = useState(roupa === 'sim' || (roupa === 'depois' && estatico));

  useEffect(() => {
    if (roupa !== 'depois' || estatico) return;
    const id = setTimeout(() => setVestido(true), VESTIU_MS);
    return () => clearTimeout(id);
  }, [roupa, estatico]);

  useEffect(() => {
    if (!anda) return;
    x.value = withTiming(xFinal, { duration: ANDAR_MS, easing: Easing.linear });
    let i = 0;
    const ciclo = setInterval(() => {
      i = (i + 1) % CICLO_PASSOS.length;
      setQuadro(CICLO_PASSOS[i]);
    }, 130);
    const fim = setTimeout(() => {
      clearInterval(ciclo);
      setQuadro(0);
      setAndando(false);
    }, ANDAR_MS);
    return () => {
      clearInterval(ciclo);
      clearTimeout(fim);
      cancelAnimation(x);
    };
  }, [anda, xFinal, x]);

  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * u - l / 2 }] }));
  // Andando, ele olha para a direita (perfil); parado, usa a pose da cena.
  const pose = andando ? 'lado' : (cena.heroi.pose ?? 'frente');
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { top: (PES_Y - HEROI_ALTURA) * u }, estilo]}>
      <HeroiAnimado pose={pose} quadro={quadro} espelhar={!andando && cena.heroi.espelhar} escala={escala} trocas={vestido ? TROCAS_ROUPA_NOVA : undefined} />
    </Animated.View>
  );
}

function Adulto({ cena, u }: { cena: Cena; u: number }) {
  const a = cena.adulto!;
  const escala = (HEROI_ALTURA * ADULTO * u) / HEROI_A;
  return (
    <View pointerEvents="none" style={[styles.abs, { left: a.x * u - (HEROI_L * escala) / 2, top: (PES_Y - HEROI_ALTURA * ADULTO) * u }]}>
      <HeroiAnimado pose={a.pose} espelhar={a.espelhar} escala={escala} trocas={TROCAS_ADULTO} />
    </View>
  );
}

/** Um objeto do palco. Todo o movimento sai de um único valor `p` (de 0 a 1, ou -1 a 1 no esfregar). */
function AtorAnimado({ ator, u, estatico }: { ator: Ator; u: number; estatico: boolean }) {
  const m = ator.mov ?? { tipo: 'parado' as const };
  const p = useSharedValue(estatico ? valorFinal(m.tipo) : 0);

  useEffect(() => {
    if (estatico) return;
    const suave = Easing.inOut(Easing.quad);
    switch (m.tipo) {
      case 'ir':
      case 'guardar':
        p.value = withDelay(250, withTiming(1, { duration: 900, easing: suave }));
        break;
      case 'vaivem':
        p.value = withDelay(150, withRepeat(withSequence(withTiming(1, { duration: 650, easing: suave }), withTiming(0, { duration: 650, easing: suave })), 2));
        break;
      case 'esfregar':
        p.value = withDelay(
          200,
          withSequence(withRepeat(withSequence(withTiming(1, { duration: 170 }), withTiming(-1, { duration: 170 })), 5), withTiming(0, { duration: 170 })),
        );
        break;
      case 'inclinar':
        p.value = withDelay(250, withTiming(1, { duration: 700, easing: suave }));
        break;
      case 'quicar':
        p.value = withRepeat(withSequence(withTiming(1, { duration: 280, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 280, easing: Easing.in(Easing.quad) })), 3);
        break;
      case 'esticar':
        p.value = withDelay(200, withTiming(1, { duration: 900, easing: suave }));
        break;
      case 'pulsar':
        p.value = withRepeat(withSequence(withTiming(1, { duration: 520, easing: suave }), withTiming(0, { duration: 520, easing: suave })), 2);
        break;
      case 'girar':
        p.value = withDelay(200, withTiming(1, { duration: 1300, easing: suave }));
        break;
    }
    return () => cancelAnimation(p);
  }, [estatico, m.tipo, p]);

  const fim = estatico ? posicaoFinal(ator) : { x: ator.x, y: ator.y, some: false };
  const base = { x: estatico ? fim.x : ator.x, y: estatico ? fim.y : ator.y };
  const tam = ator.tam * u;
  const estilo = useAnimatedStyle(() => {
    const v = p.value;
    let dx = 0;
    let dy = 0;
    let rot = 0;
    let sx = 1;
    let sc = 1;
    let op = 1;
    if (!estatico && (m.tipo === 'ir' || m.tipo === 'guardar' || m.tipo === 'vaivem')) {
      dx = (m.para.x - ator.x) * v * u;
      dy = (m.para.y - ator.y) * v * u;
      if (m.tipo === 'guardar' && v > 0.75) {
        const k = (v - 0.75) / 0.25;
        op = 1 - k;
        sc = 1 - 0.4 * k;
      }
    } else if (m.tipo === 'esfregar') dx = m.amplitude * v * u;
    else if (m.tipo === 'inclinar') rot = m.graus * v;
    else if (m.tipo === 'quicar') dy = -8 * v * u;
    else if (m.tipo === 'esticar') sx = 0.25 + 0.75 * v;
    else if (m.tipo === 'pulsar') sc = 1 + 0.12 * v;
    else if (m.tipo === 'girar') rot = 360 * v;
    return { opacity: op, transform: [{ translateX: dx }, { translateY: dy }, { rotate: `${rot}deg` }, { scaleX: sx * sc }, { scaleY: sc }] };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.abs, { left: base.x * u - tam / 2, top: base.y * u - tam / 2, width: tam, height: tam }, m.tipo === 'esticar' && styles.daEsquerda, estilo]}>
      {'sprite' in ator.coisa ? <Sprite id={ator.coisa.sprite} tam={tam} /> : <DesenhoSimples qual={ator.coisa.desenho} tam={tam} estatico={estatico} />}
    </Animated.View>
  );
}

function valorFinal(tipo: string) {
  // No quadro parado: o copo já inclinado e a cama já esticada; o resto na posição de descanso.
  return tipo === 'inclinar' || tipo === 'esticar' ? 1 : 0;
}

const CORACAO: Ret[] = [
  [1, 0, 2, 1, arte.coracao],
  [4, 0, 2, 1, arte.coracao],
  [0, 1, 7, 2, arte.coracao],
  [1, 3, 5, 1, arte.coracao],
  [2, 4, 3, 1, arte.coracao],
  [3, 5, 1, 1, arte.coracao],
  [1, 1, 1, 1, arte.louca],
];

/** Objetos que não têm PNG, montados com retângulos. */
function DesenhoSimples({ qual, tam, estatico }: { qual: Desenho; tam: number; estatico: boolean }) {
  const b = Math.max(2, tam * 0.06);
  switch (qual) {
    case 'caixa':
      return (
        <View style={{ position: 'absolute', left: 0, top: tam * 0.28, width: tam, height: tam * 0.62 }}>
          <View style={[styles.contorno, { flex: 1, backgroundColor: arte.madeira, borderWidth: b, borderRadius: b }]} />
          <View style={{ position: 'absolute', left: b, right: b, top: b, height: tam * 0.12, backgroundColor: arte.madeiraEscura }} />
        </View>
      );
    case 'mesa':
      return (
        <View style={{ position: 'absolute', left: 0, top: tam * 0.36, width: tam, height: tam * 0.4 }}>
          <View style={[styles.contorno, { height: tam * 0.12, backgroundColor: arte.madeira, borderWidth: b, borderRadius: b }]} />
          <View style={[styles.contorno, { position: 'absolute', left: tam * 0.08, top: tam * 0.1, width: tam * 0.08, height: tam * 0.28, backgroundColor: arte.madeiraEscura, borderWidth: b / 2 }]} />
          <View style={[styles.contorno, { position: 'absolute', right: tam * 0.08, top: tam * 0.1, width: tam * 0.08, height: tam * 0.28, backgroundColor: arte.madeiraEscura, borderWidth: b / 2 }]} />
        </View>
      );
    case 'vaso':
      return (
        <View style={{ width: tam, height: tam }}>
          <View style={[styles.contorno, { position: 'absolute', left: tam * 0.18, top: 0, width: tam * 0.64, height: tam * 0.34, backgroundColor: arte.louca, borderWidth: b, borderRadius: b }]} />
          <View style={[styles.contorno, { position: 'absolute', left: tam * 0.04, top: tam * 0.3, width: tam * 0.92, height: tam * 0.42, backgroundColor: arte.louca, borderWidth: b, borderRadius: tam * 0.2 }]} />
          <View style={{ position: 'absolute', left: tam * 0.2, top: tam * 0.38, width: tam * 0.6, height: tam * 0.2, backgroundColor: arte.aguaClara, borderRadius: tam * 0.1 }} />
          <View style={[styles.contorno, { position: 'absolute', left: tam * 0.26, top: tam * 0.7, width: tam * 0.48, height: tam * 0.28, backgroundColor: arte.loucaSombra, borderWidth: b }]} />
        </View>
      );
    case 'agua':
      return (
        <View style={{ width: tam, height: tam, borderRadius: tam / 2, backgroundColor: arte.agua, alignItems: 'center' }}>
          <View style={{ width: tam * 0.2, height: tam * 0.45, backgroundColor: arte.espuma, borderRadius: tam * 0.1, marginTop: tam * 0.08 }} />
        </View>
      );
    case 'gotas':
      return <Gotas tam={tam} estatico={estatico} />;
    case 'bolhas':
      return (
        <View style={{ width: tam, height: tam }}>
          {[
            [0.1, 0.5, 0.34],
            [0.5, 0.2, 0.26],
            [0.62, 0.62, 0.3],
          ].map(([x, y, r], i) => (
            <View
              key={i}
              style={[styles.contorno, { position: 'absolute', left: x * tam, top: y * tam, width: r * tam, height: r * tam, borderRadius: tam, backgroundColor: arte.espuma, borderWidth: Math.max(1.5, b / 2) }]}
            />
          ))}
        </View>
      );
    case 'balao':
      return (
        <View style={{ width: tam, height: tam }}>
          <View style={[styles.contorno, { position: 'absolute', top: tam * 0.1, width: tam, height: tam * 0.62, backgroundColor: arte.louca, borderWidth: b, borderRadius: tam * 0.2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: tam * 0.08 }]}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={{ width: tam * 0.12, height: tam * 0.12, backgroundColor: arte.contorno }} />
            ))}
          </View>
          <View style={{ position: 'absolute', left: tam * 0.6, top: tam * 0.68, width: 0, height: 0, borderTopWidth: tam * 0.22, borderLeftWidth: tam * 0.18, borderTopColor: arte.contorno, borderLeftColor: 'transparent' }} />
        </View>
      );
    case 'coracao':
      return <Pixel largura={7} altura={6} escala={tam / 7} rets={CORACAO} />;
    case 'lencol':
      return (
        <View style={[styles.contorno, { position: 'absolute', top: tam * 0.3, width: tam, height: tam * 0.34, backgroundColor: arte.lencol, borderWidth: b, borderRadius: b }]}>
          <View style={{ position: 'absolute', left: tam * 0.3, top: tam * 0.06, width: tam * 0.5, height: Math.max(1.5, b * 0.6), backgroundColor: arte.lencolDobra }} />
        </View>
      );
    case 'torneira':
      return (
        <View style={{ width: tam, height: tam }}>
          <View style={[styles.contorno, { position: 'absolute', left: tam * 0.55, top: 0, width: tam * 0.2, height: tam * 0.5, backgroundColor: arte.metal, borderWidth: b }]} />
          <View style={[styles.contorno, { position: 'absolute', left: tam * 0.05, top: tam * 0.05, width: tam * 0.7, height: tam * 0.2, backgroundColor: arte.metal, borderWidth: b }]} />
          <View style={[styles.contorno, { position: 'absolute', left: tam * 0.02, top: tam * 0.2, width: tam * 0.22, height: tam * 0.22, backgroundColor: arte.metalEscuro, borderWidth: b }]} />
        </View>
      );
    case 'pia':
      return (
        <View style={{ width: tam, height: tam }}>
          <View style={[styles.contorno, { position: 'absolute', left: tam * 0.55, top: tam * 0.02, width: tam * 0.12, height: tam * 0.3, backgroundColor: arte.metal, borderWidth: b / 2 }]} />
          <View style={[styles.contorno, { position: 'absolute', left: 0, top: tam * 0.3, width: tam, height: tam * 0.7, backgroundColor: arte.loucaSombra, borderWidth: b, borderRadius: b }]} />
          <View style={{ position: 'absolute', left: tam * 0.14, top: tam * 0.36, width: tam * 0.72, height: tam * 0.16, backgroundColor: arte.aguaClara, borderRadius: b }} />
        </View>
      );
  }
}

/** Três gotas caindo sem parar (paradas, com "reduzir movimento"). */
function Gotas({ tam, estatico }: { tam: number; estatico: boolean }) {
  return (
    <View style={{ width: tam, height: tam * 1.4 }}>
      {[0, 1, 2].map((i) => (
        <Gota key={i} i={i} tam={tam} estatico={estatico} />
      ))}
    </View>
  );
}

function Gota({ i, tam, estatico }: { i: number; tam: number; estatico: boolean }) {
  const y: SharedValue<number> = useSharedValue(estatico ? 0.3 + i * 0.2 : 0);
  useEffect(() => {
    if (estatico) return;
    y.value = withDelay(i * 230, withRepeat(withTiming(1, { duration: 700, easing: Easing.in(Easing.quad) }), -1, false));
    return () => cancelAnimation(y);
  }, [estatico, i, y]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.value * tam }], opacity: estatico ? 1 : 1 - y.value * 0.6 }));
  return (
    <Animated.View
      style={[
        styles.contorno,
        { position: 'absolute', left: (0.15 + i * 0.3) * tam, top: 0, width: tam * 0.14, height: tam * 0.24, borderRadius: tam * 0.07, backgroundColor: arte.agua, borderWidth: 1.5 },
        estilo,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  palco: { overflow: 'hidden', borderRadius: 4 },
  chao: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  abs: { position: 'absolute', left: 0 },
  contorno: { borderColor: arte.contorno },
  daEsquerda: { transformOrigin: 'left center' },
});
