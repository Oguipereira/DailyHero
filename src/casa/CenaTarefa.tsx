import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import type { HabitoId } from '@/data/catalogo';
import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { APARENCIA_ADULTO, ROUPAS, type Aparencia } from '@/heroi/aparencia';
import { HeroiVetor } from '@/heroi/HeroiVetor';
import { OBJETOS } from '@/heroi/objetos';
import { useApp } from '@/state/AppState';
import { duo } from '@/theme/tokens';

import { COREOGRAFIAS, HEROI_L, CHAO_Y, PALCO_A, PALCO_L, anguloMao, inicioDoAtor, posicaoFinal, resolverAlvo, type Ator, type Cena, type Fundo, type HeroiCena } from './coreografias';

/** Velocidade quando o herói anda no palco (unidades por segundo). */
const ANDAR_VEL = 70;

/**
 * Palco de um passo da tarefa: o cômodo, os móveis, o herói (com a aparência que a criança escolheu)
 * fazendo o gesto do passo com o objeto na mão, e os efeitos (água, espuma, brilhos).
 * `estatico` = só o quadro final (para "reduzir movimento" e para a tirinha de 3 quadros).
 */
export function CenaTarefa({ habito, passo, largura, estatico = false }: { habito: HabitoId; passo: number; largura: number; estatico?: boolean }) {
  const u = largura / PALCO_L;
  const cena = COREOGRAFIAS[habito][passo];
  return (
    <View style={[styles.palco, { width: largura, height: PALCO_A * u }]}>
      <Svg width={largura} height={PALCO_A * u} viewBox={`0 0 ${PALCO_L} ${PALCO_A}`} style={StyleSheet.absoluteFill}>
        <FundoComodo fundo={cena.fundo} />
      </Svg>
      {cena.moveis.map((m, i) => (
        <Peca key={`m${passo}-${i}`} ator={m} u={u} heroi={cena.heroi} estatico />
      ))}
      {cena.adulto ? <AdultoNaCena cena={cena} u={u} estatico={estatico} /> : null}
      <HeroiNaCena key={`h${habito}${passo}`} h={cena.heroi} u={u} estatico={estatico} />
      {cena.atores.map((a, i) => (
        <Peca key={`a${habito}${passo}-${i}`} ator={a} u={u} heroi={cena.heroi} estatico={estatico} />
      ))}
    </View>
  );
}

function HeroiNaCena({ h, u, estatico }: { h: HeroiCena; u: number; estatico: boolean }) {
  const app = useApp();
  const reduzido = useMovimentoReduzido();
  const anda = h.de !== undefined && !estatico && !reduzido;
  const x = useSharedValue(anda ? h.de! : h.x);
  const [andando, setAndando] = useState(anda);
  const [trocou, setTrocou] = useState(!!h.camisa && (!h.trocaEm || estatico || reduzido));

  useEffect(() => {
    if (!anda) return;
    const ms = (Math.abs(h.x - h.de!) / ANDAR_VEL) * 1000;
    x.value = withTiming(h.x, { duration: ms, easing: Easing.linear });
    const t = setTimeout(() => setAndando(false), ms);
    return () => {
      clearTimeout(t);
      cancelAnimation(x);
    };
  }, [anda, h.x, h.de, x]);

  useEffect(() => {
    if (!h.camisa || !h.trocaEm || estatico || reduzido) return;
    const t = setTimeout(() => setTrocou(true), h.trocaEm);
    return () => clearTimeout(t);
  }, [h.camisa, h.trocaEm, estatico, reduzido]);

  const aparencia: Aparencia = trocou && h.camisa ? { ...app.aparencia, camisa: h.camisa } : app.aparencia;
  const larg = HEROI_L * u;
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: (x.value - HEROI_L / 2) * u }] }));
  const mao = (lado: 'maoD' | 'maoE') => {
    const id = lado === 'maoD' ? h.maoD : h.maoE;
    if (!id) return undefined;
    const ang = (lado === 'maoD' ? h.maoDAng : h.maoEAng) ?? 0;
    return <G transform={`rotate(${ang - anguloMao(h, lado)})`}>{OBJETOS[id].desenho(id === 'camiseta' ? ROUPAS.verde[0] : undefined)}</G>;
  };
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { top: (CHAO_Y - 148 * (HEROI_L / 100)) * u }, estilo]}>
      <HeroiVetor
        aparencia={aparencia}
        tamanho={larg}
        acao={andando ? 'andar' : (h.acao ?? 'pose')}
        pose={h.pose}
        oscila={andando ? null : (h.oscila ?? null)}
        rosto={h.rosto}
        espelhar={h.espelhar}
        olhar={h.olhar}
        naMao={mao('maoD')}
        naMaoEsq={mao('maoE')}
        congelado={estatico}
      />
    </Animated.View>
  );
}

function AdultoNaCena({ cena, u, estatico }: { cena: Cena; u: number; estatico: boolean }) {
  const a = cena.adulto!;
  const ESC = 1.3; // o adulto é maior que a criança
  const larg = HEROI_L * ESC * u;
  return (
    <View pointerEvents="none" style={[styles.abs, { left: (a.x - (HEROI_L * ESC) / 2) * u, top: (CHAO_Y - 148 * ((HEROI_L * ESC) / 100)) * u }]}>
      <HeroiVetor aparencia={APARENCIA_ADULTO} tamanho={larg} adulto acao={a.acao ?? 'parado'} pose={a.pose} rosto={a.rosto} espelhar={a.espelhar} olhar={a.espelhar ? 1 : 0} congelado={estatico} />
    </View>
  );
}

/** Um objeto do palco (móvel parado ou ator que se mexe). */
function Peca({ ator, u, heroi, estatico }: { ator: Ator; u: number; heroi: HeroiCena; estatico: boolean }) {
  const reduzido = useMovimentoReduzido();
  const parado = estatico || reduzido;
  const m = ator.mov;
  const ini = inicioDoAtor(ator, heroi);
  const fim = m && (m.tipo === 'ir' || m.tipo === 'guardar') ? resolverAlvo(m.para, heroi) : ini;
  const base = parado ? posicaoFinal(ator, heroi) : ini;
  const p = useSharedValue(parado ? (m?.tipo === 'aparecer' ? 1 : 0) : 0);

  useEffect(() => {
    if (parado || !m) return;
    const atraso = ator.atraso ?? 0;
    const suave = Easing.inOut(Easing.quad);
    switch (m.tipo) {
      case 'ir':
      case 'guardar':
      case 'aparecer':
        p.value = withDelay(atraso, withTiming(1, { duration: 900, easing: suave }));
        break;
      case 'cair':
      case 'flutuar':
        p.value = withDelay(atraso, withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: m.tipo === 'cair' ? 600 : 1300, easing: Easing.linear })), -1));
        break;
      case 'pulsar':
        p.value = withDelay(atraso, withRepeat(withSequence(withTiming(1, { duration: 520, easing: suave }), withTiming(0, { duration: 520, easing: suave })), -1));
        break;
      case 'girar':
        p.value = withDelay(atraso, withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1));
        break;
    }
    return () => cancelAnimation(p);
  }, [parado, m, p, ator.atraso]);

  const tam = ator.tam * u;
  const dx = (fim.x - ini.x) * u;
  const dy = (fim.y - ini.y) * u;
  const tipo = parado ? 'parado' : (m?.tipo ?? 'parado');
  const estilo = useAnimatedStyle(() => {
    const v = p.value;
    let tx = 0;
    let ty = 0;
    let sc = 1;
    let rot = 0;
    let op = 1;
    if (tipo === 'ir' || tipo === 'guardar') {
      tx = dx * v;
      ty = dy * v - Math.sin(v * Math.PI) * 14 * u; // faz um arco no caminho
      if (tipo === 'guardar' && v > 0.75) {
        const k = (v - 0.75) / 0.25;
        op = 1 - k;
        sc = 1 - 0.5 * k;
      }
    } else if (tipo === 'aparecer') op = v;
    else if (tipo === 'cair') {
      ty = v * 26 * u;
      op = v < 0.15 ? v / 0.15 : 1 - v;
    } else if (tipo === 'flutuar') {
      ty = -v * 24 * u;
      op = v < 0.2 ? v / 0.2 : 1 - (v - 0.2) / 0.8;
      sc = 0.7 + 0.4 * v;
    } else if (tipo === 'pulsar') sc = 1 + 0.15 * v;
    else if (tipo === 'girar') rot = v * 360;
    return { opacity: op, transform: [{ translateX: tx }, { translateY: ty }, { rotate: `${rot}deg` }, { scale: sc }] };
  });

  const cor = ator.cor ? ROUPAS[ator.cor][0] : undefined;
  const mm = OBJETOS[ator.id].meio;
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { left: base.x * u - tam / 2, top: base.y * u - tam / 2, width: tam, height: tam }, estilo]}>
      <Svg width={tam} height={tam} viewBox={`${-mm} ${-mm} ${mm * 2} ${mm * 2}`}>
        {OBJETOS[ator.id].desenho(cor)}
      </Svg>
    </Animated.View>
  );
}

/** O cômodo ao fundo, em cores chapadas. */
function FundoComodo({ fundo }: { fundo: Fundo }) {
  const chao = CHAO_Y - 6;
  if (fundo === 'banheiro') {
    return (
      <G>
        <Rect x={0} y={0} width={PALCO_L} height={PALCO_A} fill={duo.paredeBanheiro} />
        {Array.from({ length: 10 }, (_, i) => (
          <Path key={`v${i}`} d={`M${i * 20 + 10} 60 V${chao}`} stroke={duo.azulejo} strokeWidth={1.5} />
        ))}
        {Array.from({ length: 4 }, (_, i) => (
          <Path key={`h${i}`} d={`M0 ${60 + i * 18} H${PALCO_L}`} stroke={duo.azulejo} strokeWidth={1.5} />
        ))}
        <Rect x={0} y={chao} width={PALCO_L} height={PALCO_A - chao} fill={duo.chaoBanheiro} />
        <Rect x={18} y={20} width={30} height={24} rx={6} fill={duo.janela} />
      </G>
    );
  }
  if (fundo === 'quarto') {
    return (
      <G>
        <Rect x={0} y={0} width={PALCO_L} height={PALCO_A} fill={duo.paredeQuarto} />
        <Rect x={16} y={16} width={40} height={34} rx={8} fill={duo.janela} />
        <Path d="M36 16 V50 M16 33 H56" stroke={duo.branco} strokeWidth={3} />
        <Circle cx={100} cy={30} r={6} fill={duo.amarelo} opacity={0.8} />
        <Rect x={0} y={chao} width={PALCO_L} height={PALCO_A - chao} fill={duo.chaoQuarto} />
      </G>
    );
  }
  if (fundo === 'sala') {
    return (
      <G>
        <Rect x={0} y={0} width={PALCO_L} height={PALCO_A} fill={duo.paredeSala} />
        <Rect x={20} y={18} width={46} height={36} rx={8} fill={duo.janela} />
        <Path d="M43 18 V54" stroke={duo.branco} strokeWidth={3} />
        <Rect x={0} y={chao} width={PALCO_L} height={PALCO_A - chao} fill={duo.chaoSala} />
        <Rect x={40} y={chao + 2} width={110} height={6} rx={3} fill={duo.roxo} opacity={0.35} />
      </G>
    );
  }
  return (
    <G>
      <Rect x={0} y={0} width={PALCO_L} height={PALCO_A} fill={duo.paredeCozinha} />
      {Array.from({ length: 10 }, (_, i) =>
        Array.from({ length: 2 }, (_, j) => ((i + j) % 2 ? <Rect key={`${i}-${j}`} x={i * 20} y={66 + j * 16} width={20} height={16} fill={duo.azulejoCozinha} /> : null)),
      )}
      <Rect x={130} y={14} width={44} height={34} rx={8} fill={duo.janela} />
      <Rect x={0} y={chao} width={PALCO_L} height={PALCO_A - chao} fill={duo.chaoCozinha} />
    </G>
  );
}

const styles = StyleSheet.create({
  palco: { overflow: 'hidden', borderRadius: 16 },
  abs: { position: 'absolute', left: 0, top: 0 },
});
